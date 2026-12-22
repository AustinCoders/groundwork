"use client";

import { Copy, Scene } from "@/components/home/Stage";
import { Card, Compose, Remark, Tag } from "@/components/topic/Compose";
import {
  Actions,
  Button,
  CardKicker,
  Chips,
  Heading,
  Kicker,
  Lead,
  Underlined,
  topicKit,
} from "@/components/topic/TopicKit";
import styles from "@/app/privacy/privacy.module.css";

export interface TermsEntry {
  id: string;
  title: string;
}

export function TermsHero({ entries, updated, contact }: { entries: TermsEntry[]; updated: string; contact: string }) {
  return (
    <Scene className={topicKit.hero}>
      <Copy>
        <Kicker mark="§">The rules of the house</Kicker>
        <Heading>
          <Underlined>Terms</Underlined> of use
        </Heading>
        <Lead>
          Groundwork is free to read and practise on. These terms cover the account, the things you post where others
          can see them, and what we do when someone breaks the rules.
        </Lead>
        <Actions>
          <Button href="#posting">
            Posting rules <span aria-hidden="true">→</span>
          </Button>
          <Button ghost href="/privacy">
            Privacy
          </Button>
        </Actions>
        <Chips>
          <span className={topicKit.chip}>{updated}</span>
        </Chips>
      </Copy>
      <Compose live layout="rail">
        <Card as="nav" aria-label="On this page" at="a" tilt={-1} taped>
          <CardKicker>On this page</CardKicker>
          <ol className={styles.toc}>
            {entries.map((entry, i) => (
              <li key={entry.id}>
                <a href={`#${entry.id}`}>
                  <span className={styles.num} aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {entry.title}
                </a>
              </li>
            ))}
          </ol>
          <Remark>jump to any of them</Remark>
        </Card>
        <Card at="b" tone="note" tilt={1}>
          <Tag tone="success">✓ in short</Tag>
          <CardKicker>Be kind, be honest</CardKicker>
          <p className={styles.short}>
            Help each other, keep other people&rsquo;s private details private, and post only what you have the right to
            share.
          </p>
        </Card>
        <Card at="c" tilt={-1}>
          <CardKicker>Complaints and questions</CardKicker>
          <a className={styles.contact} href={`mailto:${contact}`}>
            {contact}
          </a>
        </Card>
      </Compose>
    </Scene>
  );
}
