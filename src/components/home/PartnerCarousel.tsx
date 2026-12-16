'use client';
import styled, { keyframes } from 'styled-components';
import Image from 'next/image';
import { colors } from '@/theme';
import { Container, Eyebrow, H2, Section } from '../ui/Primitives';

const SLIDE_WIDTH = 220;
const SLIDE_HEIGHT = 124;
const GAP_PX = 24;
// Seconds per logo. Higher = slower movement.
const SECONDS_PER_LOGO = 3.5;

const Head = styled.div`
  margin-bottom: 32px;
`;

const marquee = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
`;

// Two identical groups side by side: moving by -50% lands exactly on the
// start of the second group, so the loop is seamless.
const Viewport = styled.div`
  overflow: hidden;
  padding: 8px 0 20px;
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 2%, #000 98%, transparent);
  mask-image: linear-gradient(90deg, transparent, #000 2%, #000 98%, transparent);
`;

const Track = styled.div<{ $duration: number }>`
  display: flex;
  width: max-content;
  animation: ${marquee} ${({ $duration }) => $duration}s linear infinite;
`;

const Group = styled.div`
  display: flex;
  flex-shrink: 0;
  gap: ${GAP_PX}px;
  padding-right: ${GAP_PX}px;
`;

// Pause on hover so a visitor can look at a logo; resume when the pointer leaves.
const Wrapper = styled.div`
  &:hover ${Track} {
    animation-play-state: paused;
  }
`;

const Slide = styled.div`
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: ${SLIDE_WIDTH}px;
  height: ${SLIDE_HEIGHT}px;
  padding: 20px;
  border: 1px solid ${colors.line};
  border-radius: 20px;
  background: ${colors.white};
  box-shadow: 0 8px 20px rgba(47, 52, 50, 0.05);
  transition: box-shadow 0.2s ease;

  img {
    max-width: 100%;
    max-height: 72px;
    width: auto;
    height: auto;
  }

  ${Wrapper}:hover & {
    box-shadow: 0 12px 28px rgba(47, 52, 50, 0.1);
  }
`;

function LogoGroup({
  logos,
  altPrefix,
  hidden,
}: {
  logos: string[];
  altPrefix: string;
  hidden?: boolean;
}) {
  return (
    <Group aria-hidden={hidden || undefined}>
      {logos.map((src, i) => (
        <Slide key={src}>
          <Image
            src={src}
            alt={hidden ? '' : `${altPrefix} ${i + 1}`}
            width={160}
            height={72}
            unoptimized
          />
        </Slide>
      ))}
    </Group>
  );
}

export default function PartnerCarousel({
  eyebrow,
  title,
  altPrefix,
  logos,
}: {
  eyebrow: string;
  title: string;
  altPrefix: string;
  logos: string[];
}) {
  const duration = Math.max(logos.length, 1) * SECONDS_PER_LOGO;

  return (
    <Section>
      <Container>
        <Head>
          <Eyebrow>{eyebrow}</Eyebrow>
          <H2>{title}</H2>
        </Head>

        <Wrapper role="region" aria-roledescription="carousel" aria-label={title}>
          <Viewport>
            <Track $duration={duration}>
              <LogoGroup logos={logos} altPrefix={altPrefix} />
              <LogoGroup logos={logos} altPrefix={altPrefix} hidden />
            </Track>
          </Viewport>
        </Wrapper>
      </Container>
    </Section>
  );
}
