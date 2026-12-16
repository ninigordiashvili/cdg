'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { rareDiseaseVisuals } from '@/content/rare-disease-visuals';
import type { Dictionary } from '@/get-dictionary';
import { breakpoints, colors, mq } from '@/theme';
import PageHero from '../PageHero';
import HelpCta from '../HelpCta';
import { Card, Container, H3, Section, Text, TextLink } from '../ui/Primitives';

type Item = Dictionary['rare']['items'][number];

export const DiseaseGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;

  ${mq.tablet} {
    grid-template-columns: repeat(2, 1fr);
  }

  ${mq.mobile} {
    grid-template-columns: 1fr;
  }
`;

const StyledCard = styled(Card)`
  display: grid;
  gap: 14px;
  align-content: start;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 20px 40px rgba(47, 52, 50, 0.08);
  }

  p {
    font-size: 1rem;
  }
`;

const Tag = styled.span`
  justify-self: start;
  padding: 4px 12px;
  border-radius: 999px;
  background: ${colors.sageSoft};
  color: ${colors.brandDeep};
  font-size: 0.8125rem;
  font-weight: 700;
`;

export function DiseaseCard({ item }: { item: Item }) {
  return (
    <StyledCard as="article">
      <Tag>{item.tag}</Tag>
      <H3 as="h2">{item.name}</H3>
      <Text>{item.text}</Text>
    </StyledCard>
  );
}

const VisualCard = styled.button`
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid ${colors.line};
  border-radius: 24px;
  background: ${colors.white};
  padding: 0;
  text-align: left;
  color: ${colors.ink};
  cursor: pointer;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    border-color 0.2s ease;

  img {
    display: block;
    width: 100%;
    height: auto;
    transition: transform 0.3s ease;
  }

  &:hover,
  &:focus-visible {
    transform: translateY(-4px);
    border-color: ${colors.brandDark};
    box-shadow: 0 16px 32px rgba(47, 52, 50, 0.12);
  }

  &:hover img {
    transform: scale(1.02);
  }

  &:focus-visible {
    outline: 2px solid ${colors.brandDark};
    outline-offset: 3px;
  }

  ${mq.mobile} {
    border-radius: 20px;
  }
`;

// Gallery uses two compact columns on phones instead of one large card per row.
const VisualGrid = styled(DiseaseGrid)`
  ${mq.mobile} {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
`;

// Title on the top line, small button on the bottom line at the right.
// The button is pinned to the bottom so it sits in the same place on every card.
const VisualFooter = styled.span`
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
  padding: 20px 20px 22px;

  strong {
    font-size: 1.125rem;
    line-height: 1.35;
    color: ${colors.ink};
  }

  span {
    display: inline-flex;
    align-self: flex-end;
    margin-top: auto;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    border-radius: 999px;
    background: ${colors.brandDark};
    color: ${colors.white};
    font-size: 0.8125rem;
    font-weight: 700;
    line-height: 1;
    white-space: nowrap;
  }

  ${mq.mobile} {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    padding: 12px 12px 14px;

    strong {
      font-size: 0.875rem;
    }

    span {
      align-self: flex-start;
      gap: 4px;
      padding: 7px 10px;
      font-size: 0.75rem;
    }
  }
`;

const visualSizes = `(max-width: ${breakpoints.mobile}) calc(100vw - 32px), (max-width: ${breakpoints.tablet}) calc(50vw - 36px), (max-width: 1240px) calc((100vw - 96px) / 3), 381px`;

const DetailDialog = styled.dialog`
  position: relative;
  box-sizing: border-box;
  width: min(900px, calc(100% - 32px));
  max-height: calc(100dvh - 32px);
  margin: auto;
  padding: 24px;
  overflow: auto;
  overscroll-behavior: contain;
  border: 1px solid ${colors.line};
  border-radius: 24px;
  background: ${colors.white};
  color: ${colors.ink};

  &::backdrop {
    background: rgba(27, 33, 31, 0.65);
  }

  ${mq.mobile} {
    padding: 16px;
    border-radius: 20px;
  }
`;

const DetailHeader = styled.div`
  display: flex;
  align-items: start;
  gap: 12px;
  margin-bottom: 16px;

  h2 {
    flex: 1;
    min-width: 0;
  }
`;

// Title and close button share one row, so the close button is vertically
// centred on the title instead of sitting at the top edge of the card.
const TitleRow = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding-right: 56px;

  h2 {
    margin: 0;
  }
`;

const CloseButton = styled.button`
  position: absolute;
  top: 16px;
  right: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  min-width: 44px;
  min-height: 44px;
  padding: 0;
  line-height: 1;
  border: 1px solid ${colors.line};
  border-radius: 50%;
  background: ${colors.sageSoft};
  color: ${colors.brandDeep};
  font-size: 1.5rem;
  cursor: pointer;
`;

const DetailImage = styled(Image)`
  display: block;
  flex-shrink: 0;
  width: 184px;
  height: auto;
  border: 1px solid ${colors.line};
  border-radius: 8px;

  ${mq.mobile} {
    width: 112px;
  }
`;

const DetailLinks = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  margin-top: 16px;
`;

type Visual = (typeof rareDiseaseVisuals)[number];

function visualSource(slug: string) {
  return `/assets/rare-diseases/${slug}.webp`;
}

function VisualGallery() {
  const [selected, setSelected] = useState<Visual | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (selected && dialog && !dialog.open) {
      dialog.showModal();
      dialog.scrollTop = 0;
    }
  }, [selected]);

  return (
    <>
      <VisualGrid>
        {rareDiseaseVisuals.map((visual) => (
          <VisualCard
            key={visual.slug}
            type="button"
            aria-haspopup="dialog"
            onClick={(event) => {
              triggerRef.current = event.currentTarget;
              setSelected(visual);
            }}
          >
            <Image
              src={visualSource(visual.slug)}
              alt=""
              width={1800}
              height={1540}
              sizes={visualSizes}
            />
            <VisualFooter>
              <strong>{visual.title}</strong>
              <span>იხილეთ სრულად →</span>
            </VisualFooter>
          </VisualCard>
        ))}
      </VisualGrid>
      <DetailDialog
        ref={dialogRef}
        aria-labelledby="rare-visual-title"
        onClick={(event) => {
          // A click on the backdrop lands on the <dialog> itself, outside its box.
          const dialog = dialogRef.current;
          if (!dialog || event.target !== dialog) return;
          const box = dialog.getBoundingClientRect();
          const inside =
            event.clientX >= box.left &&
            event.clientX <= box.right &&
            event.clientY >= box.top &&
            event.clientY <= box.bottom;
          if (!inside) dialog.close();
        }}
        onClose={() => {
          setSelected(null);
          triggerRef.current?.focus({ preventScroll: true });
        }}
      >
        {selected && (
          <>
            <DetailHeader>
              <DetailImage
                src={visualSource(selected.slug)}
                alt=""
                width={1800}
                height={1540}
                sizes={`(max-width: ${breakpoints.mobile}) 112px, 184px`}
              />
              <TitleRow>
                <H3 as="h2" id="rare-visual-title">
                  {selected.title}
                </H3>
                <CloseButton
                  type="button"
                  aria-label="დახურვა"
                  onClick={() => dialogRef.current?.close()}
                >
                  ×
                </CloseButton>
              </TitleRow>
            </DetailHeader>
            <Text>{selected.description}</Text>
            <DetailLinks>
              <TextLink href={visualSource(selected.slug)}>სრული ზომით ნახვა</TextLink>
              <TextLink href={selected.source}>
                {selected.slug === 'rare-disease-day'
                  ? 'MED City-ის ალბომი Facebook-ზე'
                  : 'სრული პოსტი Facebook-ზე'}
              </TextLink>
            </DetailLinks>
          </>
        )}
      </DetailDialog>
    </>
  );
}

export default function RareDiseases({
  dictionary,
  common,
  lang,
}: {
  dictionary: Dictionary['rare'];
  common: Dictionary['common'];
  lang: string;
}) {
  return (
    <>
      <PageHero eyebrow={dictionary.eyebrow} title={dictionary.title} lead={dictionary.lead} />
      <Section>
        <Container>
          {lang === 'ge' ? (
            <VisualGallery />
          ) : (
            <DiseaseGrid>
              {dictionary.items.map((item) => (
                <DiseaseCard key={item.name} item={item} />
              ))}
            </DiseaseGrid>
          )}
          <Text style={{ marginTop: 40, fontSize: 15 }}>{common.medicalNote}</Text>
        </Container>
      </Section>
      <HelpCta common={common} lang={lang} />
    </>
  );
}
