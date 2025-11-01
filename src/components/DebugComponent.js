import React from 'react';

const DebugComponent = ({ name, children }) => {
  console.log(`DebugComponent ${name}:`, {
    name,
    children,
    childrenType: typeof children,
    childrenIsFunction: typeof children === 'function',
    childrenIsElement: React.isValidElement(children)
  });

  if (typeof children === 'function') {
    return children();
  }

  if (React.isValidElement(children)) {
    return children;
  }

  return <div>Debug: Invalid children for {name}</div>;
};

export default DebugComponent;
