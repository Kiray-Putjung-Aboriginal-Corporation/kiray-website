import assert from "node:assert/strict";
import {test} from "node:test";
import {evaluate, parse} from "groq-js";
import {renderToStaticMarkup} from "react-dom/server";
import ServicesPage from "../app/our-services/page";
import nextConfig from "../next.config";
import {sanityClient} from "../sanity/lib/client";
import {getVisiblePrograms} from "../sanity/lib/programs";
import {visibleProgramsQuery} from "../sanity/lib/queries";
import {initialPrograms} from "../sanity/seed/programs";

const query = parse(visibleProgramsQuery);

async function queryPrograms(dataset: unknown[]) {
  return (await evaluate(query, {dataset})).get();
}

test("only published, explicitly visible programs reach the public list", async () => {
  const program = initialPrograms[0];
  const results = await queryPrograms([
    program,
    {...program, _id: "hidden", showOnWebsite: false},
    {...program, _id: "missing-visibility", showOnWebsite: undefined},
    {...program, _id: `drafts.${program._id}`, name: "Unapproved edit"},
    {...program, _id: `versions.release.${program._id}`, name: "Future release"},
    {...program, _id: "other-type", _type: "event"},
    {...program, _id: "missing-name", name: undefined},
    {...program, _id: "missing-description", description: null},
  ]);
  assert.deepEqual(results.map((item: {_id: string}) => item._id), [program._id]);
});

test("display order takes precedence over names, with deterministic ties", async () => {
  const program = initialPrograms[0];
  const results = await queryPrograms([
    {...program, _id: "later", name: "Aardvark", sortOrder: 30},
    {...program, _id: "same-b", name: "Beta", sortOrder: 20},
    {...program, _id: "same-a", name: "Beta", sortOrder: 20},
    {...program, _id: "earlier", name: "Zebra", sortOrder: 10},
    {...program, _id: "alpha", name: "Alpha", sortOrder: 20},
  ]);
  assert.deepEqual(results.map((item: {_id: string}) => item._id), ["earlier", "alpha", "same-a", "same-b", "later"]);
});

test("published add, edit, hide and restore operations change the query result", async () => {
  const dataset = [{...initialPrograms[0]}];
  const added = {...initialPrograms[1]};
  dataset.push(added);
  assert.equal((await queryPrograms(dataset)).length, 2);

  added.description = "Updated approved program description.";
  assert.equal((await queryPrograms(dataset))[1].description, added.description);

  added.showOnWebsite = false;
  assert.equal((await queryPrograms(dataset)).length, 1);

  added.showOnWebsite = true;
  assert.equal((await queryPrograms(dataset)).length, 2);

  for (const program of dataset) program.showOnWebsite = false;
  assert.deepEqual(await queryPrograms(dataset), []);
});

test("an empty published list stays empty instead of restoring the original cards", async (t) => {
  t.mock.method(sanityClient, "fetch", async () => []);
  assert.deepEqual(await getVisiblePrograms(), []);
});

test("reads published content with time-based revalidation and no second CDN cache", async (t) => {
  const fetch = t.mock.method(sanityClient, "fetch", async () => []);
  await getVisiblePrograms();
  assert.deepEqual(fetch.mock.calls[0].arguments, [
    visibleProgramsQuery,
    {},
    {useCdn: false, perspective: "published", next: {revalidate: 60}},
  ]);
});

test("a failed request is distinct from an empty list and does not log its response", async (t) => {
  t.mock.method(sanityClient, "fetch", async () => {throw new Error("Private response body");});
  const log = t.mock.method(console, "error", () => {});
  assert.equal(await getVisiblePrograms(), null);
  assert.deepEqual(log.mock.calls[0].arguments, ["Unable to load programs from Sanity."]);
});

test("program cards render plain text safely and retain the contact link", async (t) => {
  t.mock.method(sanityClient, "fetch", async () => [
    {...initialPrograms[0], name: "Culture & community", description: "<script>alert('test')</script>\nA second line."},
  ]);
  const html = renderToStaticMarkup(await ServicesPage());
  assert.equal((html.match(/<article /g) || []).length, 1);
  assert.match(html, /Culture &amp; community/);
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /href="\/contact"/);
});

test("the page explains an empty list without claiming the service has failed", async (t) => {
  t.mock.method(sanityClient, "fetch", async () => []);
  const html = renderToStaticMarkup(await ServicesPage());
  assert.match(html, /There are no programs listed at the moment/);
  assert.doesNotMatch(html, /<article |temporarily unavailable/);
});

test("the page explains a failed request without claiming there are no programs", async (t) => {
  t.mock.method(sanityClient, "fetch", async () => {throw new Error("Service unavailable");});
  t.mock.method(console, "error", () => {});
  const html = renderToStaticMarkup(await ServicesPage());
  assert.match(html, /Program details are temporarily unavailable/);
  assert.doesNotMatch(html, /<article |There are no programs listed/);
});

test("the imported entries keep four cards and a separate OzHarvest section with one link", async (t) => {
  const programs = await queryPrograms(initialPrograms);
  t.mock.method(sanityClient, "fetch", async () => programs);
  const html = renderToStaticMarkup(await ServicesPage());
  const [cards, partnerships] = html.split('id="community-partnerships"');
  assert.equal((cards.match(/<article /g) || []).length, 4);
  assert.doesNotMatch(cards, /OzHarvest/);
  assert.match(partnerships, /Food support with OzHarvest/);
  assert.match(partnerships, /in Cessnock\.<\/p><p[^>]*>Across the Hunter/);
  assert.match(partnerships, /href="https:\/\/www\.ozharvest\.org\/your-local-ozharvest\/newcastle\/"/);
  assert.match(partnerships, /Learn about OzHarvest Newcastle/);
  assert.doesNotMatch(html, /Ask about food support|<img /);
});

test("partnership copy, placement and visibility come from Sanity", async (t) => {
  const item = {...initialPrograms[4], name: "New partnership"};
  t.mock.method(sanityClient, "fetch", () => queryPrograms([item]));
  const html = renderToStaticMarkup(await ServicesPage());
  assert.match(html, /New partnership/);
  assert.doesNotMatch(html, /There are no programs|Food support with OzHarvest/);
  item.placement = "card";
  const card = renderToStaticMarkup(await ServicesPage());
  assert.match(card, /New partnership/);
  assert.doesNotMatch(card, /id="community-partnerships"/);
  item.showOnWebsite = false;
  const hidden = renderToStaticMarkup(await ServicesPage());
  assert.doesNotMatch(hidden, /New partnership|OzHarvest|community-partnerships/);
});

test("images and links preserve editor order on cards and partnerships", async (t) => {
  // The standalone React renderer doesn't load Next's image configuration.
  assert.ok(nextConfig.images?.remotePatterns?.some(
    (pattern) => pattern.hostname === "cdn.sanity.io" && pattern.protocol === "https",
  ));
  const env: Record<string, string | undefined> = process.env;
  const previous = env.NODE_ENV;
  env.NODE_ENV = "test";
  t.after(() => {
    if (previous === undefined) delete env.NODE_ENV;
    else env.NODE_ENV = previous;
  });
  const asset = {_type: "reference", _ref: "image-0123456789abcdef0123456789abcdef01234567-1200x800-jpg"};
  const images = [
    {_key: "one", alt: "First photo", asset},
    {_key: "two", alt: "Second photo", asset},
  ];
  const links = [
    {_key: "first", label: "Our work", url: "https://example.org/work"},
    {_key: "second", label: "More details", url: "https://example.org/details"},
  ];
  const programs = await queryPrograms([initialPrograms[0], initialPrograms[4]].map(
    (item) => ({...item, images, links}),
  ));
  t.mock.method(sanityClient, "fetch", async () => programs);
  const html = renderToStaticMarkup(await ServicesPage());
  for (const section of html.split('id="community-partnerships"')) {
    assert.match(section, /alt="First photo"[\s\S]*alt="Second photo"/);
    assert.match(section, /cdn\.sanity\.io/);
    assert.match(section, /href="https:\/\/example\.org\/work"[\s\S]*Our work[\s\S]*href="https:\/\/example\.org\/details"[\s\S]*More details/);
  }
});

test("incomplete images and invalid link targets never hide program text or render broken controls", async (t) => {
  const programs = await queryPrograms([{
    ...initialPrograms[0],
    images: [
      {_key: "a", alt: "No file"},
      {_key: "b", asset: {_ref: "image-123-200x200-png"}, alt: "  "},
    ],
    links: [
      {_key: "a", label: "Unsafe", url: "javascript:alert(1)"},
      {_key: "b", label: "Missing address"},
      {_key: "c", url: "https://example.org/no-label"},
    ],
  }]);
  t.mock.method(sanityClient, "fetch", async () => programs);
  const html = renderToStaticMarkup(await ServicesPage());
  assert.match(html, /Cultural programs/);
  assert.doesNotMatch(html, /<img |Unsafe|Missing address|no-label|javascript:/);
});
