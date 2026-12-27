// swift-tools-version: 5.9
import PackageDescription

// The wrapper that shows www/ as an app. It comes straight from its maker, pinned to one version, so no other tools are needed on the Mac.
let package = Package(
    name: "CapApp-SPM",
    platforms: [.iOS(.v16)],
    products: [.library(name: "CapApp-SPM", targets: ["CapApp-SPM"])],
    dependencies: [.package(url: "https://github.com/ionic-team/capacitor.git", exact: "9.2.1")],
    targets: [.target(name: "CapApp-SPM", dependencies: [.product(name: "Capacitor", package: "capacitor")])]
)
