{
  description = "Half Moon Bay Sargassum Project website";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = {
    nixpkgs,
    flake-utils,
    ...
  }:
    flake-utils.lib.eachDefaultSystem (system: let
      pkgs = nixpkgs.legacyPackages.${system};
      inherit (pkgs) lib;
      linux = pkgs.stdenv.hostPlatform.isLinux;
    in {
      packages.default = pkgs.runCommand "half-moon-bay-site" {} ''
        mkdir -p "$out"
        cp -r ${./site}/. "$out/"
      '';
      formatter = pkgs.alejandra;
      devShells.default = pkgs.mkShell ({
          packages = with pkgs; [alejandra just nodejs prettier];
          PLAYWRIGHT_DRIVER = pkgs.playwright-driver;
        }
        // lib.optionalAttrs linux {
          PLAYWRIGHT_BROWSERS_PATH = pkgs.playwright-driver.browsers-chromium;
        });
    });
}
