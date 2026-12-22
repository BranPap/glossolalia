import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { ComingSoon } from "../screens/ComingSoon";

test("the placeholder says there is nothing to play yet", () => {
  const html = renderToStaticMarkup(<ComingSoon />);
  expect(html).toContain("Glossolalia</h1>");
  expect(html).toContain("nothing to play yet");
});
