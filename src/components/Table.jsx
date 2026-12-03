import React from 'react';

const Table = ({ children, ...props }) => (
  <table {...props}>{children}</table>
);

export default Table;