// swift-tools-version: 6.0
// Swift 6 language mode is on by default with tools 6.0, so strict
// concurrency checking applies to every exercise in this lab.

import PackageDescription

let package = Package(
    name: "IOSAILab",
    platforms: [
        .macOS(.v14),
        .iOS(.v17)
    ],
    targets: [
        // Week 2: value vs reference semantics, copy-on-write
        .target(name: "Week02", path: "weeks/week-02/Sources"),
        .testTarget(name: "Week02Tests", dependencies: ["Week02"], path: "weeks/week-02/Tests"),

        // Week 3: memory, ARC, retain cycles, weak and unowned
        .target(name: "Week03", path: "weeks/week-03/Sources"),
        .testTarget(name: "Week03Tests", dependencies: ["Week03"], path: "weeks/week-03/Tests"),

        // New week: run `./scripts/new-week.sh NN` from the repo root.
        // It adds that week's two targets right above this comment.
    ]
)
