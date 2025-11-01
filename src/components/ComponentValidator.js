import React from 'react';

const ComponentValidator = ({ name, component }) => {
  console.log(`ComponentValidator ${name}:`, {
    name,
    component,
    componentType: typeof component,
    isFunction: typeof component === 'function',
    isClass: typeof component === 'function' && component.prototype && component.prototype.isReactComponent,
    isElement: React.isValidElement(component),
    isUndefined: component === undefined,
    isNull: component === null
  });

  if (component === undefined) {
    return <div style={{color: 'red', padding: '10px', border: '2px solid red'}}>
      ERROR: Component {name} is UNDEFINED
    </div>;
  }

  if (component === null) {
    return <div style={{color: 'orange', padding: '10px', border: '2px solid orange'}}>
      WARNING: Component {name} is NULL
    </div>;
  }

  if (typeof component !== 'function') {
    return <div style={{color: 'red', padding: '10px', border: '2px solid red'}}>
      ERROR: Component {name} is not a function (type: {typeof component})
    </div>;
  }

  return <div style={{color: 'green', padding: '5px'}}>
    ✓ Component {name} is valid
  </div>;
};

export default ComponentValidator;
