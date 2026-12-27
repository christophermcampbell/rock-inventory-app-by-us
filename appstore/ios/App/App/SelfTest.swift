#if DEBUG
import Capacitor
import UIKit

// For the automatic test in .github/workflows/ios.yml only. It isn't in the version people get.
// ROCKS_TEST holds a little JavaScript. Its answer is written to Documents/selftest.json, where the test reads it.
enum SelfTest {
    static func runIfAsked(_ screen: CAPBridgeViewController) {
        guard let script = ProcessInfo.processInfo.environment["ROCKS_TEST"], !script.isEmpty else { return }
        let out = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("selftest.json")
        try? FileManager.default.removeItem(at: out)
        run(script, on: screen, writingTo: out, triesLeft: 90)
    }

    // The page can take a while on a busy Mac, so look once a second until it has loaded.
    private static func run(_ script: String, on screen: CAPBridgeViewController, writingTo out: URL, triesLeft: Int) {
        DispatchQueue.main.asyncAfter(deadline: .now() + 1) {
            screen.bridge?.webView?.evaluateJavaScript("document.readyState === 'complete' && !!window.appStore") { ready, _ in
                guard ready as? Bool == true || triesLeft == 0 else {
                    return run(script, on: screen, writingTo: out, triesLeft: triesLeft - 1)
                }
                DispatchQueue.main.asyncAfter(deadline: .now() + 2) {
                    screen.bridge?.webView?.callAsyncJavaScript(script, arguments: [:], in: nil, in: .page) { result in
                        var text = ""
                        switch result {
                        case .success(let value): text = String(describing: value)
                        case .failure(let error): text = "ERROR \(error)"
                        }
                        try? text.write(to: out, atomically: true, encoding: .utf8)
                    }
                }
            }
        }
    }
}
#endif
