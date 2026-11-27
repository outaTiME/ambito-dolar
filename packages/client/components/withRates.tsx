import Helper from '@/utilities/Helper';

const withRates = (Component) => (props) => (
  <Component {...props} rates={Helper.useRates()} />
);

export default withRates;
