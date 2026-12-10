import { load } from "cheerio";
export function assertPublicPage(html: string) {
  const $ = load(html);
  if (
    $(
      'input[type="password"],.g-recaptcha,.h-captcha,[data-sitekey],#challenge-form',
    ).length ||
    /captcha|verify you are human|just a moment|subscribe to (continue|read)|sign in to (continue|read)|subscription required/i.test(
      $("title,h1,h2,main").text(),
    )
  )
    throw Error(
      "An access wall or bot challenge was detected. Coscina will not bypass it.",
    );
  for (const s of $('script[type="application/ld+json"]').toArray()) {
    if (/"isAccessibleForFree"\s*:\s*(false|"false")/i.test($(s).text()))
      throw Error("Publisher marks this content as paywalled.");
  }
}
