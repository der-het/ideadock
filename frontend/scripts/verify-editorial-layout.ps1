param(
    [switch]$SkipBuild
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot

Push-Location $root

$script:passed = 0
$script:warnings = 0

function Write-Section {
    param([string]$Title)

    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Cyan
    Write-Host $Title -ForegroundColor Cyan
    Write-Host "==================================================" -ForegroundColor Cyan
}

function Assert-Check {
    param(
        [bool]$Condition,
        [string]$Message
    )

    if (-not $Condition) {
        throw "FAILED: $Message"
    }

    $script:passed++

    Write-Host "PASS: $Message" -ForegroundColor Green
}

function Add-Warning {
    param([string]$Message)

    $script:warnings++

    Write-Warning $Message
}

function Test-RequiredFile {
    param([string]$Path)

    Assert-Check `
        (Test-Path $Path -PathType Leaf) `
        "File exists: $Path"

    Assert-Check `
        ((Get-Item $Path).Length -gt 100) `
        "File contains implementation: $Path"
}

function Test-Compilation {
    param(
        [string]$Entry,
        [string]$Name
    )

    $output = Join-Path `
        $env:TEMP `
        "ideadock-layout-$Name"

    npm exec -- esbuild `
        $Entry `
        --bundle `
        --packages=external `
        --format=esm `
        --loader:.png=file `
        --loader:.jpg=file `
        --loader:.jpeg=file `
        --loader:.webp=file `
        --loader:.svg=file `
        "--outdir=$output"

    Assert-Check `
        ($LASTEXITCODE -eq 0) `
        "$Name compilation"
}

try {
    Write-Section "IDEADOCK - EDITORIAL LAYOUT VERIFICATION"

    Write-Host "Project: $root"
    Write-Host "Started: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"

    Write-Section "1. REQUIRED LAYOUT FILES"

    $layout = "src\components\layout"

    $layoutFiles = @(
        "$layout\Navbar.jsx",
        "$layout\StandardNavbar.jsx",
        "$layout\EditorialNavbar.jsx",
        "$layout\EditorialNavbar.css",
        "$layout\Footer.jsx",
        "$layout\StandardFooter.jsx",
        "$layout\EditorialFooter.jsx",
        "$layout\EditorialFooter.css",
        "$layout\navigation\navigationData.js",
        "$layout\navigation\useEditorialNavigation.js",
        "$layout\navigation\CinematicMenu.jsx",
        "$layout\navigation\CinematicMenu.css",
        "$layout\navigation\MenuArtwork.jsx",
        "$layout\navigation\useMenuAccessibility.js",
        "$layout\transitions\transitionData.js",
        "$layout\transitions\usePageTransition.js",
        "$layout\transitions\PageTransition.jsx",
        "$layout\transitions\PageTransition.css",
        "$layout\transitions\EditorialRouteExperience.jsx",
        "src\App.jsx"
    )

    foreach ($file in $layoutFiles) {
        Test-RequiredFile $file
    }

    Get-Item $layoutFiles |
        Select-Object Name, Length |
        Format-Table -AutoSize

    Write-Section "2. ORIGINAL LAYOUT PRESERVATION"

    $standardNavbar = Get-Content `
        "$layout\StandardNavbar.jsx" -Raw

    $standardFooter = Get-Content `
        "$layout\StandardFooter.jsx" -Raw

    Assert-Check `
        ($standardNavbar -notmatch "isEditorialRoute") `
        "Standard navbar is not the editorial controller"

    Assert-Check `
        ($standardFooter -notmatch "isEditorialRoute") `
        "Standard footer is not the editorial controller"

    Assert-Check `
        ($standardNavbar -match "export\s+default") `
        "Standard navbar has default export"

    Assert-Check `
        ($standardFooter -match "export\s+default") `
        "Standard footer has default export"

    Write-Section "3. ROUTE-AWARE LAYOUT CONTROLLERS"

    $navbar = Get-Content `
        "$layout\Navbar.jsx" -Raw

    $footer = Get-Content `
        "$layout\Footer.jsx" -Raw

    Assert-Check `
        ($navbar -match "StandardNavbar") `
        "Navbar includes standard implementation"

    Assert-Check `
        ($navbar -match "EditorialNavbar") `
        "Navbar includes editorial implementation"

    Assert-Check `
        ($navbar -match "isEditorialRoute") `
        "Navbar uses editorial route detection"

    Assert-Check `
        ($footer -match "StandardFooter") `
        "Footer includes standard implementation"

    Assert-Check `
        ($footer -match "EditorialFooter") `
        "Footer includes editorial implementation"

    Assert-Check `
        ($footer -match "isEditorialRoute") `
        "Footer uses editorial route detection"

    Write-Section "4. ANIMATION DEPENDENCIES"

    $animationFiles = @(
        "src\components\animations\MotionProvider.jsx",
        "src\components\animations\interaction\Magnetic.jsx",
        "src\components\animations\interaction\Elastic.jsx",
        "src\components\animations\scroll\ScrollReveal.jsx",
        "src\components\animations\typography\KineticHeading.jsx",
        "src\components\animations\typography\VelocityMarquee.jsx",
        "src\components\animations\transitions\AmbientField.jsx",
        "src\components\animations\transitions\MorphingShape.jsx",
        "src\components\animations\transitions\FloatingLayer.jsx",
        "src\components\animations\transitions\LivingGlass.jsx",
        "src\hooks\animation\useMotionPreferences.js",
        "public\logo.svg"
    )

    foreach ($file in $animationFiles) {
        Test-RequiredFile $file
    }

    Write-Section "5. JAVASCRIPT SYNTAX"

    $javascriptFiles = @(
        "$layout\navigation\navigationData.js",
        "$layout\navigation\useEditorialNavigation.js",
        "$layout\navigation\useMenuAccessibility.js",
        "$layout\transitions\transitionData.js",
        "$layout\transitions\usePageTransition.js"
    )

    foreach ($file in $javascriptFiles) {
        node --check $file

        Assert-Check `
            ($LASTEXITCODE -eq 0) `
            "JavaScript syntax: $file"
    }

    Write-Section "6. HOOK EXPORTS"

    node --input-type=module -e "import navigation from './src/components/layout/navigation/useEditorialNavigation.js'; import accessibility from './src/components/layout/navigation/useMenuAccessibility.js'; if(typeof navigation!=='function'||typeof accessibility!=='function'){process.exit(1)} console.log('Navigation and accessibility hooks available');"

    Assert-Check `
        ($LASTEXITCODE -eq 0) `
        "Navigation and accessibility hook exports"

    Write-Section "7. ROUTING AND ACCOUNT LOGIC"

    @"
import {
  isEditorialRoute,
  isNavigationActive,
  getAccountNavigation,
} from "./src/components/layout/navigation/navigationData.js";

import {
  normalizeTransitionPath,
  isTransitionRoute,
  getTransitionContent,
  shouldAnimateTransition,
} from "./src/components/layout/transitions/transitionData.js";

const tests = [];

function test(name, condition) {
  tests.push({
    name,
    passed: Boolean(condition),
  });
}

const editorialRoutes = [
  "/",
  "/about",
  "/about/",
];

const standardRoutes = [
  "/jobs",
  "/jobs/123",
  "/dashboard",
  "/company/dashboard",
  "/my-applications",
  "/my-jobs",
  "/received-applications",
  "/workspaces",
  "/workspaces/123",
  "/profile",
  "/admin",
  "/admin/users",
  "/login",
  "/register",
  "/register/individual",
  "/register/company",
  "/unknown",
];

for (const route of editorialRoutes) {
  test(
    "Editorial layout: " + route,
    isEditorialRoute(route)
  );

  test(
    "Editorial transition route: " + route,
    isTransitionRoute(route)
  );
}

for (const route of standardRoutes) {
  test(
    "Standard layout classification: " + route,
    !isEditorialRoute(route)
  );

  test(
    "No cinematic transition route: " + route,
    !isTransitionRoute(route)
  );
}

test(
  "Home navigation active",
  isNavigationActive("/", "/")
);

test(
  "Home not active on About",
  !isNavigationActive("/about", "/")
);

test(
  "About navigation active",
  isNavigationActive("/about", "/about")
);

test(
  "Jobs active on job details",
  isNavigationActive("/jobs/123", "/jobs")
);

test(
  "Unrelated route not active",
  !isNavigationActive("/jobs-other", "/jobs")
);

const guest = getAccountNavigation({
  isAuthenticated: false,
  authLoading: false,
});

test(
  "Guest sign-in link",
  guest.some(item => item.href === "/login")
);

test(
  "Guest registration link",
  guest.some(item => item.href === "/register")
);

test(
  "Guest account link count",
  guest.length === 2
);

test(
  "Authentication loading hides account links",
  getAccountNavigation({
    authLoading: true,
  }).length === 0
);

const accounts = [
  ["user", "/dashboard"],
  ["company", "/company/dashboard"],
  ["admin", "/admin"],
];

for (const [role, href] of accounts) {
  const links = getAccountNavigation({
    isAuthenticated: true,
    authLoading: false,
    currentUser: { role },
  });

  test(
    "Account destination: " + role,
    links[0]?.href === href
  );

  test(
    "No guest links for " + role,
    links.every(
      item =>
        item.href !== "/login" &&
        item.href !== "/register"
    )
  );
}

test(
  "Unknown role uses account redirect",
  getAccountNavigation({
    isAuthenticated: true,
    authLoading: false,
    currentUser: { role: "unknown" },
  })[0]?.href === "/account"
);

test(
  "Trailing slash normalization",
  normalizeTransitionPath("/about/") === "/about"
);

test(
  "Home transition content",
  getTransitionContent("/")?.label === "HOME"
);

test(
  "About transition content",
  getTransitionContent("/about")?.label === "ABOUT"
);

test(
  "No transition content for jobs",
  getTransitionContent("/jobs") === null
);

const transitionCases = [
  ["/", "/about", false, true],
  ["/about", "/", false, true],
  ["/", "/about/", false, true],
  ["/about/", "/about", false, false],
  ["/", "/", false, false],
  ["/", "/jobs", false, false],
  ["/jobs", "/about", false, false],
  ["/dashboard", "/", false, false],
  ["/login", "/dashboard", false, false],
  ["/", "/about", true, false],
  ["/about", "/", true, false],
  [null, "/", false, false],
];

for (const [
  previousPath,
  nextPath,
  reducedMotion,
  expected,
] of transitionCases) {
  test(
    "Transition " +
      previousPath +
      " -> " +
      nextPath +
      " reduced=" +
      reducedMotion,
    shouldAnimateTransition({
      previousPath,
      nextPath,
      reducedMotion,
    }) === expected
  );
}

for (const result of tests) {
  console.log(
    (result.passed ? "PASS: " : "FAIL: ") +
    result.name
  );
}

const failed = tests.filter(
  item => !item.passed
);

console.log("");
console.log(
  "Logic checks: " +
  (tests.length - failed.length) +
  "/" +
  tests.length
);

if (failed.length) {
  process.exit(1);
}
"@ | node --input-type=module

    Assert-Check `
        ($LASTEXITCODE -eq 0) `
        "Complete navigation and transition logic"

    Write-Section "8. APPLICATION INTEGRATION"

    $app = Get-Content "src\App.jsx" -Raw

    $providers = @(
        "AppProvider",
        "BrowserRouter",
        "MotionProvider",
        "EditorialRouteExperience"
    )

    foreach ($provider in $providers) {
        Assert-Check `
            (
                $app -match "<$provider>" -and
                $app -match "</$provider>"
            ) `
            "Provider integration: $provider"
    }

    Assert-Check `
        (
            $app -match '<EditorialRouteExperience>\s*<ApplicationRoutes\s*/>\s*</EditorialRouteExperience>'
        ) `
        "Transition controller wraps application routes"

    Assert-Check `
        ($app -match '<Navbar\s*/>') `
        "Navbar mounted in application"

    Assert-Check `
        ($app -match '<Footer\s*/>') `
        "Footer mounted in application"

    Assert-Check `
        ($app -match '<ScrollToTop\s*/>') `
        "Scroll reset mounted"

    Assert-Check `
        (
            [regex]::Matches(
                $app,
                "export\s+default\s+function\s+App\s*\("
            ).Count -eq 1
        ) `
        "Single App default export"

    Write-Section "9. PRESERVED APPLICATION ROUTES"

    $routes = @(
        "/",
        "/about",
        "/jobs",
        "/jobs/:id",
        "/login",
        "/register",
        "/register/individual",
        "/register/company",
        "/account",
        "/dashboard",
        "/my-applications",
        "/company/dashboard",
        "/my-jobs",
        "/received-applications",
        "/workspaces",
        "/workspaces/:id",
        "/profile",
        "/admin",
        "users",
        "companies",
        "categories",
        "workspaces",
        "reports",
        "*"
    )

    foreach ($route in $routes) {
        $pattern =
            'path\s*=\s*"' +
            [regex]::Escape($route) +
            '"'

        Assert-Check `
            ($app -match $pattern) `
            "Route declaration: $route"
    }

    Write-Section "10. AUTHENTICATION GUARD DECLARATIONS"

    $guards = @(
        'GuestOnlyRoute',
        'RoleRoute roles={["user"]}',
        'RoleRoute roles={["company"]}',
        'RoleRoute roles={["user", "company"]}',
        'RoleRoute roles={["admin"]}',
        'DashboardRedirect'
    )

    foreach ($guard in $guards) {
        Assert-Check `
            ($app.Contains($guard)) `
            "Guard declaration: $guard"
    }

    Write-Section "11. ACCESSIBILITY SOURCE CHECKS"

    $menuSource = Get-Content `
        "$layout\navigation\CinematicMenu.jsx" -Raw

    $accessibilitySource = Get-Content `
        "$layout\navigation\useMenuAccessibility.js" -Raw

    $footerSource = Get-Content `
        "$layout\EditorialFooter.jsx" -Raw

    $transitionSource = Get-Content `
        "$layout\transitions\PageTransition.jsx" -Raw

    $combinedMenuSource =
        $menuSource + "`n" + $accessibilitySource

    Assert-Check `
        ($combinedMenuSource -match "Escape") `
        "Drawer Escape handling declared"

    Assert-Check `
        ($combinedMenuSource -match "\.focus\s*\(") `
        "Drawer focus management declared"

    Assert-Check `
        (
            $combinedMenuSource -match 'aria-modal|showModal\s*\('
        ) `
        "Modal accessibility mechanism declared"

    Assert-Check `
        ($footerSource -match "handleBackToTop") `
        "Footer back-to-top handler declared"

    Assert-Check `
        ($footerSource -match "reducedMotion") `
        "Footer reduced-motion handling declared"

    Assert-Check `
        ($transitionSource -match 'aria-hidden="true"') `
        "Transition overlay hidden from accessibility tree"

    Assert-Check `
        ($transitionSource -match "clearTimeout") `
        "Transition timeout cleanup declared"

    Write-Section "12. LUCIDE ICON EXPORTS"

    node --input-type=module -e "import * as icons from 'lucide-react'; const names=['ArrowUp','ArrowUpRight','ArrowRight','Asterisk','Network','Sparkles','Plus','X']; const missing=names.filter(name=>!icons[name]); if(missing.length){console.error(missing);process.exit(1)} console.log('Required icon exports available');"

    Assert-Check `
        ($LASTEXITCODE -eq 0) `
        "Required Lucide icon exports"

    Write-Section "13. COMPONENT COMPILATION"

    Test-Compilation `
        "$layout\Navbar.jsx" `
        "navbar"

    Test-Compilation `
        "$layout\navigation\CinematicMenu.jsx" `
        "cinematic-menu"

    Test-Compilation `
        "$layout\Footer.jsx" `
        "footer"

    Test-Compilation `
        "$layout\transitions\EditorialRouteExperience.jsx" `
        "page-transitions"

    Write-Section "14. PRODUCTION BUILD"

    if ($SkipBuild) {
        Add-Warning "Production build skipped by request."
    } else {
        npm run build

        Assert-Check `
            ($LASTEXITCODE -eq 0) `
            "Production build"
    }

    Write-Section "15. PRODUCTION ASSET INTEGRATION"

    if ($SkipBuild) {
        Add-Warning "Production asset verification skipped because no fresh build was requested."
    } else {
        Assert-Check `
            (Test-Path "dist\index.html" -PathType Leaf) `
            "Production index.html"

        Assert-Check `
            (Test-Path "dist\assets" -PathType Container) `
            "Production assets directory"

        $cssAssets = @(
            Get-ChildItem `
                "dist\assets" `
                -Filter "*.css" `
                -File
        )

        $selectors = @(
            ".id-editorial-footer",
            ".id-page-transition"
        )

        foreach ($selector in $selectors) {
            $matches = @(
                $cssAssets |
                    Where-Object {
                        Select-String `
                            -LiteralPath $_.FullName `
                            -Pattern $selector `
                            -SimpleMatch `
                            -Quiet
                    }
            )

            Assert-Check `
                ($matches.Count -gt 0) `
                "Production CSS selector: $selector"
        }

        $menuAssets = @(
            Get-ChildItem "dist\assets" -File |
                Where-Object {
                    $_.Name -match "CinematicMenu"
                }
        )

        if ($menuAssets.Count -eq 0) {
            Add-Warning "No separately named cinematic menu chunks found."
        } else {
            $menuAssets |
                Select-Object Name, @{
                    Name = "SizeKB"
                    Expression = {
                        [math]::Round($_.Length / 1KB, 2)
                    }
                } |
                Format-Table -AutoSize
        }
    }

    Write-Section "16. PERFORMANCE BASELINE"

    if (-not $SkipBuild) {
        $assets = @(
            Get-ChildItem `
                "dist\assets" `
                -File `
                -Recurse
        )

        $javascript = @(
            $assets |
                Where-Object {
                    $_.Extension -eq ".js"
                }
        )

        $styles = @(
            $assets |
                Where-Object {
                    $_.Extension -eq ".css"
                }
        )

        $images = @(
            $assets |
                Where-Object {
                    $_.Extension -in @(
                        ".png",
                        ".jpg",
                        ".jpeg",
                        ".webp",
                        ".avif",
                        ".svg"
                    )
                }
        )

        $totalBytes = (
            $assets |
                Measure-Object Length -Sum
        ).Sum

        $jsBytes = (
            $javascript |
                Measure-Object Length -Sum
        ).Sum

        $cssBytes = (
            $styles |
                Measure-Object Length -Sum
        ).Sum

        $imageBytes = (
            $images |
                Measure-Object Length -Sum
        ).Sum

        [PSCustomObject]@{
            TotalAssets = $assets.Count
            JavaScriptFiles = $javascript.Count
            CSSFiles = $styles.Count
            ImageFiles = $images.Count
            TotalMB = [math]::Round(
                $totalBytes / 1MB, 2
            )
            JavaScriptMB = [math]::Round(
                $jsBytes / 1MB, 2
            )
            CSSKB = [math]::Round(
                $cssBytes / 1KB, 2
            )
            ImageMB = [math]::Round(
                $imageBytes / 1MB, 2
            )
        } | Format-List

        Write-Host "`nLargest production assets:" -ForegroundColor Cyan

        $assets |
            Sort-Object Length -Descending |
            Select-Object -First 15 Name, @{
                Name = "SizeKB"
                Expression = {
                    [math]::Round($_.Length / 1KB, 2)
                }
            } |
            Format-Table -AutoSize

        $largeChunks = @(
            $javascript |
                Where-Object {
                    $_.Length -gt 500000
                } |
                Sort-Object Length -Descending
        )

        if ($largeChunks.Count -gt 0) {
            Add-Warning "$($largeChunks.Count) JavaScript chunks exceed 500 kB."

            $largeChunks |
                Select-Object Name, @{
                    Name = "SizeKB"
                    Expression = {
                        [math]::Round($_.Length / 1000, 2)
                    }
                } |
                Format-Table -AutoSize
        }

        $largeImages = @(
            $images |
                Where-Object {
                    $_.Length -gt 300000
                } |
                Sort-Object Length -Descending
        )

        if ($largeImages.Count -gt 0) {
            Add-Warning "$($largeImages.Count) images exceed 300 kB."

            $largeImages |
                Select-Object Name, @{
                    Name = "SizeKB"
                    Expression = {
                        [math]::Round($_.Length / 1000, 2)
                    }
                } |
                Format-Table -AutoSize
        }
    }

    Write-Section "FINAL VERIFICATION SUMMARY"

    Write-Host "Passed verification assertions: $script:passed" -ForegroundColor Green

    Write-Host "Warnings: $script:warnings" -ForegroundColor Yellow

    Write-Host "Failed assertions: 0" -ForegroundColor Green

    Write-Host "Finished: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"

    if ($SkipBuild) {
        Write-Host "`nStatic layout verification PASSED." -ForegroundColor Green
        Write-Host "Production verification was skipped." -ForegroundColor Yellow
    } else {
        Write-Host "`nBatch 24.8.5 static and production verification PASSED." -ForegroundColor Green
    }

    Write-Host "Runtime and visual testing remain pending." -ForegroundColor Yellow

} catch {
    Write-Host ""
    Write-Host "VERIFICATION STOPPED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red

    throw
} finally {
    Pop-Location
}
