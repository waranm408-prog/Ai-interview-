import React from 'react';
import CountUp from 'react-countup';

const AnimatedCounter = ({ end, duration = 2, suffix = '', prefix = '' }) => {
  return (
    <CountUp
      end={end}
      duration={duration}
      suffix={suffix}
      prefix={prefix}
      separator=","
      decimals={0}
    />
  );
};

export default AnimatedCounter;
