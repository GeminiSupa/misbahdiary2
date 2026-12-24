import Link from "next/link";
import { Section, Steps } from "@/components/marketing/blocks";

const link = "font-medium text-primary underline";

export function ContactSteps() {
  return (
    <>
      <Steps
        items={[
          {
            title: "Search the directory",
            text: (
              <>
                Choose the city where the property, court or family is, and the practice area.{" "}
                <Link href="/lawyers?whatsapp=1" className={link}>Show lawyers who take WhatsApp</Link>
              </>
            ),
          },
          { title: "Send a short first message", text: "Use WhatsApp, or Send a message on the lawyer's page with your email address or phone number. Say where you live, what the matter is about, and the city in Pakistan." },
          { title: "Agree a call time and fee", text: "Give times in Pakistan time. Ask for the fee, court costs and what is included, in writing." },
          { title: "Then send documents", text: "Send copies after you have checked who you are dealing with. Keep the originals until you are told exactly why they are needed." },
        ]}
      />
      <p className="text-base text-muted-foreground">
        The directory is new, so there may be no one listed for your city yet. You can also see law firms in{" "}
        <Link href="/lawyers-in-islamabad" className={link}>Islamabad</Link>,{" "}
        <Link href="/lawyers-in-lahore" className={link}>Lahore</Link> and{" "}
        <Link href="/lawyers-in-karachi" className={link}>Karachi</Link>. We have not checked those firms.
      </p>
    </>
  );
}

export function PropertyCourt() {
  return (
    <Section title="Property disputes in Islamabad">
      <p>
        The Establishment of Special Court (Overseas Pakistanis Property) Act 2024 provides a special court for disputes over
        land and buildings in the Islamabad Capital Territory. It covers people with a Pakistani passport, CNIC, NICOP, POC or
        OPF membership card who live, work or study abroad for more than 182 days in a year.
      </p>
      <p>
        The Act lets someone you authorise file the petition, and it provides for you to take part by video link. For property
        in a province, ask a lawyer there which court applies.
      </p>
    </Section>
  );
}

export function SafetyList() {
  return (
    <Section title="Protect yourself">
      <ul className="list-disc space-y-2 pl-5">
        <li>Confirm the lawyer&apos;s licence with their bar council before you pay.</li>
        <li>Pay into an account in the lawyer&apos;s or firm&apos;s own name, and ask for a receipt.</li>
        <li>Ask for the case number, so you can follow the case yourself on the court&apos;s website.</li>
        <li>Do not sign a general power of attorney if one for a single matter is enough.</li>
        <li>Be careful with anyone who promises a result. No lawyer controls what a court decides.</li>
      </ul>
    </Section>
  );
}
