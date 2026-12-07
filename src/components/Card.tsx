import { Tooltip } from '@chakra-ui/react';
import styled from '@emotion/styled';
import { GenIcon } from 'react-icons';

// BsGithub from react-icons/bs, built here because that module holds every
// Bootstrap icon (1.8 MB unminified in dev) and we need only this one
const BsGithub = GenIcon({
  tag: 'svg',
  attr: { fill: 'currentColor', viewBox: '0 0 16 16' },
  child: [
    {
      tag: 'path',
      attr: {
        d: 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z',
      },
      child: [],
    },
  ],
});

const Container = styled.div`
  width: min(300px, 80vw);
  aspect-ratio: 3 / 4;
  border-radius: 20px;
  padding: 1rem 2rem;
  border: 1px solid rgba(200 200 200 / 0.2);
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  gap: 52px;
  text-align: center;
  color: #eee;
  text-shadow: 0 1px 0 #999;
  color: rgba(255 255 255 / 0.7);

  a {
    font-size: 3rem;
  }
`;

const Card: React.FC = () => {
  return (
    <Container>
      <p>3D card effect with react and framer motion</p>
      <Tooltip
        hasArrow
        label="See the code on GitHub"
        my={4}
        placement="bottom"
      >
        <a href="https://github.com/arielbk/shiny-3d-card">
          <BsGithub />
        </a>
      </Tooltip>
    </Container>
  );
};

export default Card;
