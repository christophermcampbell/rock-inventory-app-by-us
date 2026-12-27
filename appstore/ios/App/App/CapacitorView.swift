import Capacitor
import SwiftUI

// The one screen in the app. It shows www/ and gives it the phone's storage (RockStore.swift)
class RockViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(RockStore())
        #if DEBUG
        SelfTest.runIfAsked(self)
        #endif
    }
}

struct CapacitorView: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> CAPBridgeViewController { RockViewController() }
    func updateUIViewController(_ controller: CAPBridgeViewController, context: Context) {}
}
