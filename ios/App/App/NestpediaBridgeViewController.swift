import UIKit
import Capacitor

class NestpediaBridgeViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(NestpediaPlugin())
    }
}
