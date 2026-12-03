import React from 'react';

const TableRow = ({ children, ...props }) => (
  <tr {...props}>{children}</tr>
);

export default TableRow;