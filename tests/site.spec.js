const { test: base, expect } = require("@playwright/test");

const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const origin = new URL(baseURL).origin;
    const errors = [];

    await page.route("**/*", (route) => {
      return new URL(route.request().url()).origin === origin ? route.continue() : route.abort();
    });
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("response", (response) => {
      if (response.status() >= 400 && response.request().resourceType() !== "document") {
        errors.push(`${response.status()} ${response.url()}`);
      }
    });

    await use(page);
    expect(errors).toEqual([]);
  },
});

test("mobile navigation and theme work with external requests blocked", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Jong-Hyuk Im" })).toBeVisible();
  await expect(page.locator(".profile img")).toHaveJSProperty("complete", true);

  const toggle = page.getByRole("button", { name: "Toggle navigation" });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  const theme = page.getByRole("button", { name: "Change theme" });
  await expect(page.locator("html")).toHaveAttribute("data-theme-setting", "system");
  await theme.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme-setting", "light");
  await theme.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.locator("#navbar").getByRole("link", { name: "CV", exact: true }).click();
  await expect(page).toHaveURL(/\/cv\/$/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("the 320px homepage leads directly to projects, research and the CV", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/");

  const highlights = page.getByRole("navigation", { name: "Highlights" });
  await expect(highlights.getByRole("link", { name: "CV" })).toBeInViewport();
  await expect(page.getByText("Data Systems Engineer", { exact: true })).toBeInViewport();
  await expect(page.getByText("지금은 기업 문서를 읽고 가공해 사람이 찾고 AI가 활용할 수 있게 하는 시스템을 개발합니다.")).toBeInViewport();

  await highlights.getByRole("link", { name: "Projects" }).click();
  await expect(page).toHaveURL(/#storage-projects$/);
  const projects = page.getByRole("region", { name: "Featured projects" });
  await expect(projects.getByRole("heading", { name: "Featured projects" })).toBeInViewport();
  await expect(projects.getByRole("link")).toHaveText(["Seahorse Cloud →", "AKB →", "Tmax Cloud Block Storage →", "Tibero Active Storage →"]);
  await expect(projects.getByRole("listitem").first()).toContainText(/스토리지.*RAG.*vsync/);
  await expect(projects.locator(".project-summary-comparison")).toHaveText([
    /Pinecone Database.*Pinecone Assistant/,
    /GBrain/,
    /Amazon EBS/,
    /Oracle ASM.*ZetaData.*Oracle Exadata/,
  ]);
  await expect(page.locator("#navbar").getByRole("link", { name: "Repositories" })).toHaveCount(0);

  await highlights.getByRole("link", { name: "Research" }).click();
  await expect(page).toHaveURL(/#selected-research$/);
  await expect(page.getByRole("heading", { name: "Selected research" })).toBeInViewport();
  await expect(page.locator("#selected-research .publication-title-link").first()).toHaveAttribute("href", /^https:\/\//);

  await highlights.getByRole("link", { name: "CV" }).click();
  await expect(page).toHaveURL(/\/cv\/$/);
  const storageEvaluation = page.locator(".cv-section .list-group-item").filter({ hasText: "벡터 DB용 분산 스토리지 비교 시험" });
  await expect(storageEvaluation.locator(".date-column")).toHaveText("2025.01");
  await expect(storageEvaluation.locator(".items > li")).toHaveCount(1);
});

for (const width of [320, 768, 1346]) {
  test(`portfolio pages share their content edges at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const home = await page.locator(".about-intro").boundingBox();
    const routes = [
      ["/cv/", ".cv-layout"],
      ["/publications/", ".publications"],
      ["/projects/", ".project-summaries"],
      ["/projects/seahorse-cloud/", ".project-case-body"],
      ["/blog/", ".writing-list"],
      ["/blog/2026/vsync-table-context/", "#markdown-content"],
      ["/blog/2025/talk0/", "d-article > p"],
      ["/blog/2025/talk1/", "d-article > p"],
    ];

    for (const [route, selector] of routes) {
      await page.goto(route);
      const content = await page.locator(selector).first().boundingBox();
      const brand = await page.locator("#navbar .navbar-brand").boundingBox();
      const heading = await page.getByRole("heading", { level: 1 }).first().boundingBox();
      const header = await page.locator("#navbar").boundingBox();

      expect(content.x, route).toBeCloseTo(home.x);
      expect(content.width, route).toBeCloseTo(home.width);
      expect(brand.x, route).toBeCloseTo(home.x);
      expect(heading.y, route).toBeGreaterThanOrEqual(header.y + header.height);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBeLessThanOrEqual(width);
    }
  });
}

test("each featured project has a readable case study and a way back", async ({ page }) => {
  await page.goto("/projects/");
  const list = page.getByRole("main");
  const cases = [
    ["AKB", "/projects/akb/", "문서 버전과 변경 이력", "PostgreSQL 이력 저장소 구현 PR", "https://github.com/dnotitia/akb/pull/321", /GBrain.*Open Knowledge Format/],
    ["Seahorse Cloud", "/projects/seahorse-cloud/", "vsync에서 문서의 맥락을 보존하기", "CV의 프로젝트 기록", "/cv/#projects", /VDBaaS.*Pinecone Database.*Pinecone Assistant/],
    ["Tmax Cloud Block Storage", "/projects/tmax-cloud-storage/", "복제와 재해 복구", "Ceph RBD 미러링 문서", "https://docs.ceph.com/en/latest/rbd/rbd-mirroring/", /Amazon EBS/],
    ["Tibero Active Storage", "/projects/tibero-active-storage/", "블록 정합성 검증", "Tibero ZetaData 제품 문서", "https://docs.tibero.com/zetadata.en/introduction", /Oracle ASM.*ZetaData.*Oracle Exadata/],
  ];

  for (const [title, url, designHeading, reference, referenceUrl, comparison] of cases) {
    await list.getByRole("link", { name: title, exact: true }).click();
    await expect(page).toHaveURL(url);
    await expect(list.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(list.getByRole("heading", { name: designHeading })).toBeVisible();
    const sources = list.getByRole("region", { name: "관련 자료" });
    await expect(sources).toContainText(comparison);
    await expect(sources.getByRole("link", { name: reference })).toHaveAttribute("href", referenceUrl);
    await list.getByRole("link", { name: "All projects" }).click();
    await expect(page).toHaveURL("/projects/");
  }
});

test("project evidence is readable at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/projects/seahorse-cloud/#vsync-example");

  const example = page.locator("#vsync-example");
  await expect(example).toContainText("총톤수 50톤 미만 선박의 검사 수수료 65,000원");
  await expect
    .poll(() =>
      example.evaluate((paragraph) => {
        const header = document.querySelector("#navbar").getBoundingClientRect();
        return paragraph.getBoundingClientRect().top - header.bottom;
      })
    )
    .toBeGreaterThanOrEqual(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

  await page.getByRole("link", { name: "문서별 결과와 표의 머리글을 남긴 방법" }).click();
  await expect(page).toHaveURL("/blog/2026/vsync-table-context/");
  await expect(page.getByRole("table", { name: "가상의 선박 검사 수수료표" })).toContainText("65,000원");
  await expect(page.getByRole("table", { name: "문서별 상위 5개 검색 결과의 근거 포함률" })).toContainText("87%");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.getByRole("link", { name: "Seahorse Cloud 프로젝트로 돌아가기" }).click();
  await expect(page).toHaveURL("/projects/seahorse-cloud/");

  await page.goto("/projects/akb/");
  await expect(page.locator(".project-case-body h2").first()).toHaveText("원본 변경을 따라가는 AKB Flow");
  const benchmark = page.locator("#akb-vacuum-result");
  await expect(benchmark).toContainText("문서 100만 건 중 80만 건");
  await expect(benchmark).toContainText("2.86초에서 1밀리초");
  await expect(benchmark.getByRole("link", { name: "측정 조건과 회귀 테스트를 담은 PR" })).toHaveAttribute("href", "https://github.com/dnotitia/akb/pull/690#measured");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

for (const width of [320, 390, 768, 1346]) {
  test(`CV fits ${width}px and the work link jumps below the header`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/cv/");
    const toc = page.getByRole("navigation", { name: "On this page" });
    const work = toc.getByRole("link", { name: "Work", exact: true });
    await expect(work).toBeVisible();

    const geometry = await page.evaluate(() => {
      const heading = document.querySelector("h1").getBoundingClientRect();
      const toc = document.querySelector("#toc-sidebar").getBoundingClientRect();
      const firstSection = document.querySelector(".cv-section").getBoundingClientRect();
      const basics = document.querySelector(".cv-basics").getBoundingClientRect();
      const links = [...document.querySelectorAll(".cv-basics a")];
      return {
        headingBottom: heading.bottom,
        sectionLeft: firstSection.left,
        sectionTop: firstSection.top,
        tocTop: toc.top,
        tocBottom: toc.bottom,
        tocRight: toc.right,
        contentWidth: document.documentElement.scrollWidth,
        linksFit: links.every((link) => link.getBoundingClientRect().right <= basics.right + 1),
      };
    });
    expect(geometry.contentWidth).toBeLessThanOrEqual(width);
    expect(geometry.linksFit).toBe(true);
    expect(geometry.headingBottom).toBeLessThanOrEqual(geometry.tocTop);
    if (width < 576) {
      expect(geometry.tocBottom).toBeLessThanOrEqual(geometry.sectionTop + 1);
    } else {
      expect(geometry.tocRight).toBeLessThanOrEqual(geometry.sectionLeft + 1);
    }

    await work.click();
    await expect(page).toHaveURL(/#work$/);
    await expect
      .poll(() =>
        page.locator("#work").evaluate((heading) => {
          const header = document.querySelector("#navbar").getBoundingClientRect();
          const { top } = heading.getBoundingClientRect();
          return top >= header.bottom - 1 && top < window.innerHeight;
        })
      )
      .toBe(true);
  });
}

test("publications can be filtered, cleared and expanded with the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/publications/");
  const filter = page.getByLabel("Filter publications");
  const clear = page.getByRole("button", { name: "Clear filter" });
  const status = page.getByRole("status");
  const items = page.locator(".bibliography > li");
  const visibleItems = items.filter({ visible: true });
  await expect(filter).toBeVisible();
  const total = await items.count();
  expect(total).toBeGreaterThan(0);

  await filter.fill("homomorphic");
  await expect.poll(() => visibleItems.count()).toBeLessThan(total);
  expect(await visibleItems.count()).toBeGreaterThan(0);

  await filter.fill("no-portfolio-publication-matches-84729");
  await expect(status).toHaveText("0 results");
  await expect(visibleItems).toHaveCount(0);
  await clear.click();
  await expect(filter).toBeFocused();
  await expect(visibleItems).toHaveCount(total);

  const disclosure = page.locator("details.more-authors").first();
  await disclosure.locator("summary").press("Enter");
  await expect(disclosure).toHaveJSProperty("open", true);
});

test("the notes archive works and removed example routes return the site's 404", async ({ page }) => {
  await page.goto("/");
  const writing = page.getByRole("region", { name: "Writing" });
  await expect(writing.getByRole("link", { name: "스캔한 표에서 65,000원만 검색되면" })).toBeVisible();
  await expect(writing.getByRole("link", { name: "부끄러운 이직, 그리고 배운 것" })).toBeVisible();
  await writing.getByRole("link", { name: "All notes" }).click();
  await expect(page).toHaveURL(/\/blog\/$/);
  await expect(page.getByRole("link", { name: "부끄러운 이직, 그리고 배운 것" })).toHaveCount(1);
  await expect(page.getByRole("link", { name: "AI가 운영 매뉴얼의 옛 링크까지 고쳐도 될까" })).toHaveCount(0);
  await page.getByRole("link", { name: "일과 삶", exact: true }).click();
  await expect(page).toHaveURL(/\/blog\/category\/talks\/$/);
  await expect(page.getByRole("link", { name: "부끄러운 이직, 그리고 배운 것" })).toBeVisible();
  const response = await page.goto("/teaching/");
  expect(response.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await expect(page.locator('meta[http-equiv="refresh"]')).toHaveCount(0);
});

for (const article of ["talk0", "talk1"]) {
  test(`the published note ${article} renders offline`, async ({ page }) => {
    await page.goto(`/blog/2025/${article}/`);
    await expect(page.locator("d-title h1")).toBeVisible();
    await expect(page.locator("d-article")).toBeVisible();
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the mobile CV contents links are available without JavaScript", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto("/cv/");
    await page.getByRole("navigation", { name: "On this page" }).getByRole("link", { name: "Work", exact: true }).click();
    await expect(page).toHaveURL(/#work$/);
    await expect(page.getByRole("heading", { name: "Work", exact: true })).toBeInViewport();
  });

  test("repositories and publications remain readable", async ({ page }) => {
    await page.goto("/repositories/");
    await expect(page.getByRole("link", { name: "AKB", exact: true })).toHaveAttribute("href", "/projects/akb/");
    await page.goto("/publications/");
    await expect(page.locator(".bibliography > li").first()).toBeVisible();
    await expect(page.getByLabel("Filter publications")).toBeHidden();
  });
});
