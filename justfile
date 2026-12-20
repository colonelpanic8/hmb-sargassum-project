default:
    @just --list

format_files := "site/*.html preview/*.html site/*.css site/*.js preview/*.js scripts/*.mjs tests/*.cjs README.md AGENTS.md brand/README.md .github/workflows/ci.yml"

fmt:
    alejandra flake.nix
    prettier --write {{format_files}}

fmt-check:
    alejandra --check flake.nix
    prettier --check {{format_files}}

lint:
    for file in site/*.js preview/*.js scripts/*.mjs tests/*.cjs; do node --check "$file" || exit 1; done

build:
    node scripts/standalone.mjs

pages: build
    node scripts/pages.mjs

logos:
    node scripts/logos.mjs

test: build
    node tests/homepage.cjs

check: fmt-check lint test
