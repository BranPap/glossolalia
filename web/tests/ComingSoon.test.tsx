import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { ComingSoon } from "../screens/ComingSoon";

test("the placeholder links back to the exercises on the front page", () => {
  const html = renderToStaticMarkup(<ComingSoon />);
  expect(html).toContain("Glossolalia</h1>");
  expect(html).toContain('<a href="/">');
});
