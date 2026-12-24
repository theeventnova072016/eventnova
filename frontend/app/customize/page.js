import { templates } from '../template-data';
import CustomizeCategoryPicker from './category-picker';
import '../eventnova/eventnova.css';

export const metadata = { title: 'Customize an invitation | EventNova' };

export default function CustomizePage() {
  const choices = ['Wedding', 'Birthday', 'Events'].map((category) => {
    const template = category === 'Birthday'
      ? templates.find((item) => item.name === 'Aarav’s Garden Birthday')
      : category === 'Wedding'
        ? templates.find((item) => item.name === 'Aangan')
        : templates.find((item) => item.name === 'The Long Table');
    return template ? { ...template, image: typeof template.image === 'string' ? template.image : template.image.src } : null;
  }).filter(Boolean);
  return <div id="eventnova" className="invitation-customizer-page"><CustomizeCategoryPicker templates={choices} /></div>;
}
