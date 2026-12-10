import InfoPage, { infoMetadata, textLink } from "@/components/info/InfoPage";
import { ADDRESS_LINE, EMAIL, PHONE, SITE_NAME, tel } from "@/lib/site";

export const dynamic = "force-static";

const PATH = "/privacy";
const TITLE = "Privacy policy";
const DESC =
  "What personal information Digitech collects when you shop with us, why, who we share it with, and how to see, correct or delete it.";

export const metadata = infoMetadata({ path: PATH, title: TITLE, description: DESC });

const TOC = [
  { id: "collect", label: "What we collect" },
  { id: "use", label: "How we use it" },
  { id: "share", label: "Who we share it with" },
  { id: "cookies", label: "Cookies and storage" },
  { id: "tracking", label: "Order tracking" },
  { id: "keep", label: "How long we keep it" },
  { id: "rights", label: "Your choices" },
  { id: "security", label: "Security" },
  { id: "changes", label: "Changes and contact" },
];

export default function PrivacyPage() {
  return (
    <InfoPage
      path={PATH}
      eyebrow="Policy"
      title={TITLE}
      toc={TOC}
      updated
      intro={`${SITE_NAME} ("Digitech", "we") collects only what we need to deliver your orders and look after you afterwards. We never sell your information.`}
    >
      <h2 id="collect">What we collect</h2>
      <h3>When you order</h3>
      <ul>
        <li>Your name, phone number and, if you give it, your email address.</li>
        <li>Your delivery address and city.</li>
        <li>What you ordered, the price, any coupon used, and the order's delivery status.</li>
      </ul>
      <h3>When you create an account</h3>
      <ul>
        <li>Your name and email address, and a password, which we store only in scrambled (hashed) form.</li>
        <li>If you sign in with Google, the name and email address Google shares with us.</li>
        <li>Your saved cart and order history.</li>
      </ul>
      <h3>When you browse</h3>
      <ul>
        <li>A count of page visits, which contains nothing that identifies you.</li>
        <li>The standard technical logs our servers keep, such as IP address, browser type and the pages requested.</li>
        <li>
          How the site is used, through Google Analytics: pages viewed, products viewed and added to cart, checkout steps, and orders
          placed (order number and amounts, never your name, phone or address), with your approximate location, device and browser.
        </li>
      </ul>
      <p>We don't use advertising trackers.</p>

      <h2 id="use">How we use it</h2>
      <ul>
        <li>To confirm your order by phone, deliver it and collect payment.</li>
        <li>To show you your order's progress on the tracking page.</li>
        <li>To help with faulty items, returns and warranty claims.</li>
        <li>To run your account, including sign-in and verification emails.</li>
        <li>To keep the site secure and prevent fraud.</li>
        <li>To understand which products and pages are useful, and where the site gets in people's way, so we can improve it.</li>
        <li>To keep the records the law requires of a business.</li>
      </ul>
      <p>We don't send marketing messages unless you've asked for them.</p>

      <h2 id="share">Who we share it with</h2>
      <ul>
        <li>
          <strong>Delivery:</strong> our riders or courier get your name, phone number and address, only to deliver your order.
        </li>
        <li>
          <strong>Service providers:</strong> the companies that host our website and send our email, under their obligation to keep it
          confidential. If you use Google sign-in, Google handles that sign-in. Google Analytics receives the usage information described
          above.
        </li>
        <li>
          <strong>Brands and service centres:</strong> for a warranty claim, the details on your invoice may be shared with the brand's
          authorised service centre.
        </li>
        <li>
          <strong>The law:</strong> when we're legally required to, for example by a court or the authorities.
        </li>
      </ul>
      <p>We never sell or rent your personal information.</p>

      <h2 id="cookies">Cookies and storage</h2>
      <p>We use a small number of cookies and browser storage. These are needed for the site to work:</p>
      <ul>
        <li>Sign-in cookies that keep you logged in to your account.</li>
        <li>Your cart, saved in your browser so it's still there when you come back.</li>
        <li>The orders you've recently tracked on this device, so you can open them again quickly. You can remove them from the tracking page.</li>
      </ul>
      <p>
        Google Analytics also sets its own cookies (named <code>_ga</code>) to tell visits apart. You can block them in your browser
        settings or with Google's{" "}
        <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className={textLink}>
          Analytics opt-out add-on
        </a>
        ; the site works the same without them.
      </p>
      <p>Clearing your browser's data removes all of these. You'll need to sign in again and your cart will be emptied.</p>

      <h2 id="tracking">Order tracking</h2>
      <p>
        Anyone who has both your order number and the phone number used for it can see the order's status. Your phone number, email and
        address are partly hidden on the tracking page, unless you're signed in to the account that placed the order.
      </p>

      <h2 id="keep">How long we keep it</h2>
      <p>
        We keep order records for as long as we need them for delivery, returns, warranty and the business records the law requires. Account
        information is kept until you ask us to delete your account.
      </p>

      <h2 id="rights">Your choices</h2>
      <p>You can ask us to:</p>
      <ul>
        <li>Tell you what personal information we hold about you.</li>
        <li>Correct anything that's wrong.</li>
        <li>Delete your account and the information we don't need to keep by law.</li>
      </ul>
      <p>
        Email <a href={`mailto:${EMAIL}`} className={textLink}>{EMAIL}</a> or call{" "}
        <a href={tel()} className={textLink}>{PHONE}</a>. We may ask you to confirm who you are first. We handle personal information in line
        with Nepal's Individual Privacy Act, 2075 (2018).
      </p>

      <h2 id="security">Security</h2>
      <p>
        The site uses an encrypted connection (HTTPS), passwords are stored hashed, and only staff who need your details to handle your order
        can see them. No system is perfectly secure, so please keep your password private.
      </p>

      <h2 id="changes">Changes and contact</h2>
      <p>
        If we change this policy, we'll update this page and the date at the top. Questions? Write to{" "}
        <a href={`mailto:${EMAIL}`} className={textLink}>{EMAIL}</a> or visit us at {ADDRESS_LINE}.
      </p>
    </InfoPage>
  );
}
