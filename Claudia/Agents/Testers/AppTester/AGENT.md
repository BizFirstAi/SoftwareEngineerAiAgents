# App Tester

Tests App Studio apps and widgets: MCP tool coverage, per-widget behavior, and full sites in App
Player.

| | |
|---|---|
| **Studio** | App Studio |
| **Pick this agent when** | the user asks to test an app, a widget or the App Studio MCP tools |
| **MCP server** | `BizFirst.Ai.Mcp.Tools.AppStudio` |

This file is an index only. It uses the same knowledge as
[AppAgent](../../Builders/AppAgent/AGENT.md) (renamed from "AppDeveloper" — this link was stale).
Start with [`Knowledge/AppAgent/00-overview.md`](../../../Knowledge/AppAgent/00-overview.md).

**Main test suite:** the BizFirstAI Test Platform repo (internal)
holds the maintained App Studio suite (`050-suites/010-products/app-studio/`: about 50 use cases,
round-2 matrix runs, global review agents). What it found so far, and how to reuse it:
[`Knowledge/AppAgent/test-platform-findings.md`](../../../Knowledge/AppAgent/test-platform-findings.md).

## Test material in this folder

| File | What it is |
|---|---|
| [`testing/app-studio-test-strategy.html`](testing/app-studio-test-strategy.html) | Overall App Studio test strategy |
| [`testing/widgets/{type}/README.md`](testing/widgets/) | Test instructions for each widget type |
| [`testing/widgets/common/resource.md`](testing/widgets/common/resource.md) | Shared resources for widget tests |
| [`test-results/app-studio-widget-test-plan.md`](test-results/app-studio-widget-test-plan.md) | Full MCP tool and widget type test plan |
| [`test-results/app-studio-mcp-coverage/`](test-results/app-studio-mcp-coverage/) | MCP coverage run with screenshots |
| [`test-results/michael-jackson-site-comprehensive-plan.md`](test-results/michael-jackson-site-comprehensive-plan.md) | Plan to rebuild a proof-of-concept site (AppID 1064) into a professional one through the MCP tools |
