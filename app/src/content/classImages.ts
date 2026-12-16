import type { ImageSourcePropType } from 'react-native';

// Imágenes aportadas por el equipo (recortadas 4:5 y optimizadas). La clave es el `slug` de class_types.
export const classImages: Record<string, ImageSourcePropType> = {
  aerobicos: require('../../assets/classes/aerobicos.jpg'),
  pilates: require('../../assets/classes/pilates.jpg'),
  zumba: require('../../assets/classes/zumba.jpg'),
  'alta-intensidad': require('../../assets/classes/alta-intensidad.jpg'),
  'body-pump': require('../../assets/classes/body-pump-gap.jpg'),
  'ciclismo-indoor': require('../../assets/classes/ciclismo-indoor.jpg'),
  hiit: require('../../assets/classes/hiit-cross-training.jpg'),
};
