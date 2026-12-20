// @ts-nocheck
import { compose } from '@reduxjs/toolkit';
import { useDispatch } from 'react-redux';

import * as actions from '@/actions';
import CardItemView from '@/components/CardItemView';
import CardView from '@/components/CardView';
import FixedScrollView from '@/components/FixedScrollView';
import withContainer from '@/components/withContainer';
import Helper from '@/utilities/Helper';
import { goToConversion, goToRatesWithPopToTop } from '@/utilities/Navigation';

const DeveloperScreen = () => {
  const dispatch = useDispatch();
  const setAppDonationModal = Helper.useSharedSetter('appDonationModal');
  const setActivityToast = Helper.useSharedSetter('activityToast');
  return (
    <FixedScrollView>
      <CardView title="Acciones" plain>
        {[
          ['Limpiar almacenamiento', () => dispatch(actions.clearStore())],
          ['Limpiar cotizaciones', () => dispatch(actions.clearRates())],
          [
            'Simular error de carga',
            () => {
              Helper.failNextRates = true;
              dispatch(actions.clearRates());
            },
          ],
          ['Ver cotizaciones', goToRatesWithPopToTop],
          ['Ver conversor', goToConversion],
          ['Simular excepción', () => Helper.forceException()],
          // force open at every change of value
          ['Ver modal de donación', () => setAppDonationModal(Date.now())],
          [
            'Ver toast de actividad',
            () => setActivityToast('Toast de actividad'),
          ],
        ].map(([title, onAction]) => (
          <CardItemView
            key={title}
            title={title}
            chevron={false}
            onAction={onAction}
          />
        ))}
      </CardView>
    </FixedScrollView>
  );
};

export default compose(withContainer)(DeveloperScreen);
