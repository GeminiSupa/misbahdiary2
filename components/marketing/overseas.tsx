import Link from "@/components/i18n/link";
import { Section, Steps } from "@/components/marketing/blocks";
import { useT } from "#i18n";

const link = "font-medium text-primary underline";

export function ContactSteps() {
  const t = useT();
  return (
    <>
      <Steps
        items={[
          {
            title: "Search the directory",
            text: (
              <>
                {t.rich("Choose the city where the property, court or family is, and the practice area. <0>Show lawyers who take WhatsApp</0>", [(children) => <Link href="/lawyers?whatsapp=1" className={link}>{children}</Link>])}
              </>
            ),
          },
          { title: "Send a short first message", text: "Use WhatsApp, or Send a message on the lawyer's page with your email address or phone number. Say where you live, what the matter is about, and the city in Pakistan." },
          { title: "Agree a call time and fee", text: "Give times in Pakistan time. Ask for the fee, court costs and what is included, in writing." },
          { title: "Then send documents", text: "Send copies after you have checked who you are dealing with. Keep the originals until you are told exactly why they are needed." },
        ]}
      />
      <p className="text-base text-muted-foreground">
        {t.rich("The directory is new, so there may be no one listed for your city yet. You can also see law firms in <0>Islamabad</0>, <1>Lahore</1> and <2>Karachi</2>. We have not checked those firms.", [(children) => <Link href="/lawyers-in-islamabad" className={link}>{children}</Link>, (children) => <Link href="/lawyers-in-lahore" className={link}>{children}</Link>, (children) => <Link href="/lawyers-in-karachi" className={link}>{children}</Link>])}
      </p>
    </>
  );
}

export function PropertyCourt() {
  const t = useT();
  return (
    <Section title={t("Property disputes in Islamabad")}>
      <p>
        {t("The Establishment of Special Court (Overseas Pakistanis Property) Act 2024 provides a special court for disputes over land and buildings in the Islamabad Capital Territory. It covers people with a Pakistani passport, CNIC, NICOP, POC or OPF membership card who live, work or study abroad for more than 182 days in a year.")}
      </p>
      <p>
        {t("The Act lets someone you authorise file the petition, and it provides for you to take part by video link. For property in a province, ask a lawyer there which court applies.")}
      </p>
    </Section>
  );
}

export function SafetyList() {
  const t = useT();
  return (
    <Section title={t("Protect yourself")}>
      <ul className="list-disc space-y-2 ps-5">
        <li>{t("Confirm the lawyer's licence with their bar council before you pay.")}</li>
        <li>{t("Pay into an account in the lawyer's or firm's own name, and ask for a receipt.")}</li>
        <li>{t("Ask for the case number, so you can follow the case yourself on the court's website.")}</li>
        <li>{t("Do not sign a general power of attorney if one for a single matter is enough.")}</li>
        <li>{t("Be careful with anyone who promises a result. No lawyer controls what a court decides.")}</li>
      </ul>
    </Section>
  );
}
