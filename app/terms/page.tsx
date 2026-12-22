import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/frame/PageFrame";
import { Foot, FootLink, TopicPage } from "@/components/topic/TopicKit";
import { pageMetadata } from "@/lib/metadata";
import { PrivacySection } from "@/app/privacy/PrivacySection";
import { TermsHero, type TermsEntry } from "./TermsHero";

export const metadata: Metadata = pageMetadata({
  title: "Terms of use",
  description:
    "The terms for using Groundwork: who can make an account, the rules for questions, answers and messages, how reports and suspensions work, and how to raise a complaint.",
  path: "/terms",
});

const CONTACT = "help@austincoders.com";

const ENTRIES: TermsEntry[] = [
  { id: "using", title: "Using Groundwork" },
  { id: "account", title: "Your account" },
  { id: "posting", title: "Posting rules" },
  { id: "yours", title: "What you post stays yours" },
  { id: "reports", title: "Reports and suspensions" },
  { id: "content", title: "Our content and its limits" },
  { id: "complaints", title: "Complaints and contact" },
  { id: "changes", title: "Changes to these terms" },
];

export default function TermsPage() {
  return (
    <PageFrame title="Terms" mark="§" accent="blue" skipLabel="Skip to the terms" layout="reader">
      <TopicPage accent="blue">
        <TermsHero entries={ENTRIES} updated="Last updated 22 December 2026" contact={CONTACT} />

        <PrivacySection no="01" id="using" label="Using" title="Using Groundwork">
          <p>
            Groundwork is run by AustinCoders at groundwork.austincoders.com. Reading, practising and mock interviews
            work without an account. By making an account or posting anything on the site, you agree to these terms and
            to the <Link href="/privacy">privacy notes</Link>.
          </p>
          <p>
            You need to be 18 or older to make an account, or have a parent or guardian agree to it for you. The site is
            offered as it is: we work to keep it running and correct, but we do not promise it will always be available
            or free of mistakes.
          </p>
        </PrivacySection>

        <PrivacySection no="02" id="account" label="Account" title="Your account">
          <p>
            Use your own email or sign-in, keep your password to yourself, and turn on two-step sign-in if you can. One
            person per account; do not make accounts to get around a limit or a suspension. You can delete your account
            at any time from account settings. That removes your profile and progress; questions, answers and messages
            you posted stay so threads still make sense, but no longer show your name. Delete any of them first if you
            want them gone.
          </p>
        </PrivacySection>

        <PrivacySection no="03" id="posting" label="Posting" title="Posting rules">
          <p>
            These apply to questions, answers, messages, group posts, profiles, whiteboards and anything else other
            members can see.
          </p>
          <ul>
            <li>Be respectful. No harassment, threats, hate or personal attacks.</li>
            <li>No spam, advertising, referral codes or links posted only to sell something.</li>
            <li>
              Keep private details private: no one else&rsquo;s phone number, address, email or documents without their
              consent, and no sharing of what someone told you in a private message.
            </li>
            <li>
              Post only what you have the right to share. No leaked or confidential interview questions under a
              non-disclosure agreement, no pirated material, and no one else&rsquo;s work passed off as yours.
            </li>
            <li>No malware, phishing, or code meant to break or attack the site or another person.</li>
            <li>No sexual content, and nothing illegal under Indian law.</li>
            <li>Do not pretend to be another person, a company or a member of our team.</li>
          </ul>
        </PrivacySection>

        <PrivacySection no="04" id="yours" label="Yours" title="What you post stays yours">
          <p>
            You keep the rights to what you write. By posting it where others can see it, you let us show, store and
            format it on Groundwork for as long as it stays posted. Questions and answers are public and may be indexed
            by search engines; messages are seen only by the people in the conversation. Delete a post and we stop
            showing it.
          </p>
        </PrivacySection>

        <PrivacySection no="05" id="reports" label="Reports" title="Reports and suspensions">
          <p>
            Every post and profile has a report button. Reports reach the two people who run the site, who look at the
            post and the account&rsquo;s history. Depending on what we find, we may dismiss the report, warn the
            account, remove the post, or suspend the account for a set time. Serious or repeated breaks of the rules can
            lead to the account being closed. If you think we got it wrong, write to us and we will look again.
          </p>
        </PrivacySection>

        <PrivacySection no="06" id="content" label="Content" title="Our content and its limits">
          <p>
            The chapters, exercises, quizzes and interview notes are written with AI assistance and checked by tests and
            by us. They are for learning. Interview processes change, and nothing here guarantees an offer or a result.
            The site&rsquo;s own text and code belong to AustinCoders; you are welcome to use what you learn, but please
            do not copy the site wholesale.
          </p>
        </PrivacySection>

        <PrivacySection no="07" id="complaints" label="Complaints" title="Complaints and contact">
          <p>
            For a complaint about a post, an account, your data or these terms, write to the grievance contact, Akshat
            Austin, at <a href={`mailto:${CONTACT}`}>{CONTACT}</a>. We reply within 7 days and aim to resolve a
            complaint within 30. For something urgent, such as a threat or someone&rsquo;s private details, put
            &ldquo;Urgent&rdquo; in the subject and we will act on it first.
          </p>
          <p>These terms are governed by the laws of India.</p>
        </PrivacySection>

        <PrivacySection no="08" id="changes" label="Changes" title="Changes to these terms">
          <p>
            When these terms change in a way that matters, we say so on the site before the change applies. The date at
            the top shows the latest version.
          </p>
        </PrivacySection>

        <Foot>
          <FootLink href="/privacy">Privacy</FootLink>
          <FootLink href="/">All topics</FootLink>
        </Foot>
      </TopicPage>
    </PageFrame>
  );
}
