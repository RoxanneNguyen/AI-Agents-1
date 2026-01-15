/**
 * Main Layout Component
 */

import React from "react";
import { Outlet } from "react-router-dom";
import { createStyles } from "antd-style";


const useStyles = createStyles(({ css }) => ({
  layout: css`
    display: flex;
    flex-direction: column;
    background: #000000;
    height: 100vh;
    overflow: hidden;
  `,
  container: css`
    display: flex;
    flex: 1;
    overflow: hidden;
  `,
  main: css`
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  `,
}));

export const Layout: React.FC = () => {
  const { styles } = useStyles();

  return (
    <div className={styles.layout}>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
};
