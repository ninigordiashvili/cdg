'use client';
import Image from 'next/image';
import styled from 'styled-components';
import type { Dictionary } from '@/get-dictionary';
import { colors, mq } from '@/theme';
import { useState } from 'react';
import PageHero from '../PageHero';
import HelpCta from '../HelpCta';
import DetailDialog from '../ui/DetailDialog';
import { Card, Container, H2, H3, Section, Text } from '../ui/Primitives';

const Split = styled.div`
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 64px;
  align-items: center;

  ${mq.tablet} {
    grid-template-columns: 1fr;
    gap: 32px;
  }
`;

const Stack = styled.div`
  display: grid;
  gap: 16px;
`;

const ReadMore = styled.button`
  justify-self: start;
  margin-top: 8px;
  padding: 0;
  border: 0;
  background: none;
  color: ${colors.brandDark};
  font: inherit;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 4px;
  cursor: pointer;

  &:hover {
    color: ${colors.brandDeep};
  }

  &:focus-visible {
    outline: 2px solid ${colors.brandDark};
    outline-offset: 4px;
    border-radius: 4px;
  }
`;

// Picture slot for each value card. Replace the placeholder with an <Image>
// once real photos are available.
const ImageSlot = styled.div`
  display: grid;
  place-items: center;
  aspect-ratio: 16 / 9;
  margin: 0 0 4px;
  border-radius: 16px;
  background: ${colors.sageSoft};
  color: ${colors.brandDeep};

  svg {
    width: 40px;
    height: 40px;
    opacity: 0.6;
  }
`;

// Title button that stretches over the whole card, so the whole card is clickable.
const CardButton = styled.button`
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-weight: 700;
  text-align: left;
  cursor: pointer;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
  }

  &:focus-visible {
    outline: none;
  }

  &:focus-visible::after {
    outline: 2px solid ${colors.brandDark};
    outline-offset: 2px;
  }
`;

const MoreHint = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: auto;
  padding-top: 6px;
  color: ${colors.brandDark};
  font-size: 0.9375rem;
  font-weight: 700;
  white-space: nowrap;
`;

const LogoPanel = styled.div`
  display: grid;
  place-items: center;
  padding: 48px;
  border-radius: 32px;
  background: ${colors.creamSoft};
  border: 1px solid ${colors.line};

  img {
    width: 100%;
    max-width: 360px;
    height: auto;
  }

  ${mq.mobile} {
    padding: 32px 24px;
    border-radius: 24px;
  }
`;

const Values = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-top: 40px;

  ${mq.tablet} {
    grid-template-columns: repeat(2, 1fr);
  }

  ${mq.mobile} {
    grid-template-columns: 1fr;
  }
`;

const ValueCard = styled(Card)`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 24px;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    border-color 0.2s ease;

  &:hover,
  &:focus-within {
    transform: translateY(-4px);
    border-color: ${colors.brandDark};
    box-shadow: 0 16px 32px rgba(47, 52, 50, 0.1);
  }

  p {
    font-size: 0.9375rem;
  }
`;

const TeamGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  margin-top: 40px;

  ${mq.tablet} {
    grid-template-columns: repeat(2, 1fr);
  }

  ${mq.mobile} {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
    margin-top: 28px;
  }
`;

const MemberCard = styled(Card)`
  display: grid;
  justify-items: center;
  gap: 12px;
  padding: 32px 24px;
  text-align: center;

  ${mq.mobile} {
    padding: 20px 12px;
    gap: 8px;
  }
`;

const Avatar = styled.div`
  display: grid;
  place-items: center;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: ${colors.sageSoft};
  border: 4px solid ${colors.white};
  box-shadow: 0 8px 20px rgba(47, 52, 50, 0.08);

  svg {
    width: 56px;
    height: 56px;
    fill: ${colors.brandDeep};
  }
`;

const MemberRole = styled(Text)`
  color: ${colors.muted};
  font-size: 0.9375rem;
`;

export default function About({
  dictionary,
  common,
  lang,
}: {
  dictionary: Dictionary['about'];
  common: Dictionary['common'];
  lang: string;
}) {
  const [storyOpen, setStoryOpen] = useState(false);
  const [openValue, setOpenValue] = useState<number | null>(null);
  const activeValue = openValue === null ? null : dictionary.values[openValue];

  return (
    <>
      <PageHero eyebrow={dictionary.eyebrow} title={dictionary.title} lead={dictionary.lead} />
      <Section>
        <Container>
          <Split>
            <Stack>
              <H2>{dictionary.story.title}</H2>
              {dictionary.story.paragraphs.map((p) => (
                <Text key={p}>{p}</Text>
              ))}
              <ReadMore type="button" aria-haspopup="dialog" onClick={() => setStoryOpen(true)}>
                {dictionary.story.readMore}
              </ReadMore>
            </Stack>
            <LogoPanel>
              <Image
                src="/assets/logo/logo-stacked-green.svg"
                alt="Foundation for CDG Syndrome and Autism"
                width={360}
                height={231}
              />
            </LogoPanel>
          </Split>
          <Values>
            {dictionary.values.map((v, i) => (
              <ValueCard key={v.title}>
                <ImageSlot aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <rect
                      x="3"
                      y="4"
                      width="18"
                      height="16"
                      rx="2"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <circle cx="9" cy="10" r="2" fill="currentColor" />
                    <path
                      d="M4 18l5-5 4 4 3-3 4 4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                  </svg>
                </ImageSlot>
                <H3>
                  <CardButton type="button" aria-haspopup="dialog" onClick={() => setOpenValue(i)}>
                    {v.title}
                  </CardButton>
                </H3>
                <Text>{v.text}</Text>
                <MoreHint aria-hidden="true">{dictionary.story.readMore} →</MoreHint>
              </ValueCard>
            ))}
          </Values>
        </Container>
      </Section>
      <Section $tone="cream">
        <Container>
          <H2>{dictionary.team.title}</H2>
          <TeamGrid>
            {dictionary.team.members.map((m, i) => (
              <MemberCard key={i}>
                <Avatar aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-3.9 0-8 2-8 5.5V22h16v-2.5c0-3.5-4.1-5.5-8-5.5Z" />
                  </svg>
                </Avatar>
                <H3>{m.name}</H3>
                <MemberRole>{m.role}</MemberRole>
              </MemberCard>
            ))}
          </TeamGrid>
        </Container>
      </Section>
      <DetailDialog
        open={storyOpen}
        onClose={() => setStoryOpen(false)}
        title={dictionary.story.title}
        paragraphs={dictionary.story.fullParagraphs}
        closeLabel={dictionary.readClose}
      />
      <DetailDialog
        open={activeValue !== null}
        onClose={() => setOpenValue(null)}
        title={activeValue?.title ?? ''}
        paragraphs={activeValue?.details ?? []}
        closeLabel={dictionary.readClose}
      />
      <div style={{ height: 96 }} />
      <HelpCta common={common} lang={lang} />
    </>
  );
}
