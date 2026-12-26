import UIKit
import Capacitor

class NestpediaBridgeViewController: CAPBridgeViewController {
    override var preferredStatusBarStyle: UIStatusBarStyle {
        traitCollection.userInterfaceStyle == .dark ? .lightContent : .darkContent
    }

    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(NestpediaPlugin())
        configureWebView()
    }

    override func traitCollectionDidChange(_ previousTraitCollection: UITraitCollection?) {
        super.traitCollectionDidChange(previousTraitCollection)
        setNeedsStatusBarAppearanceUpdate()
        view.backgroundColor = groupedBackground
        webView?.backgroundColor = groupedBackground
        webView?.scrollView.backgroundColor = groupedBackground
    }

    private var groupedBackground: UIColor {
        UIColor { traits in
            traits.userInterfaceStyle == .dark
                ? UIColor.black
                : UIColor(red: 242 / 255, green: 242 / 255, blue: 247 / 255, alpha: 1)
        }
    }

    private func configureWebView() {
        view.backgroundColor = groupedBackground
        webView?.isOpaque = false
        webView?.backgroundColor = groupedBackground
        webView?.scrollView.backgroundColor = groupedBackground
        webView?.scrollView.contentInsetAdjustmentBehavior = .never
        webView?.scrollView.keyboardDismissMode = .interactive
        webView?.scrollView.alwaysBounceVertical = true
        webView?.scrollView.minimumZoomScale = 1
        webView?.scrollView.maximumZoomScale = 1
        webView?.scrollView.pinchGestureRecognizer?.isEnabled = false
        if #available(iOS 16.4, *) {
            webView?.isInspectable = true
        }
    }
}
