import { useAuth } from '../contexts/AuthContext';
import { translations } from '../i18n/translations';

export const useTranslation = () => {
    const { lang } = useAuth();

    const t = (key: string) => {
        const keys = key.split('.');
        let result: any = translations[lang];

        for (const k of keys) {
            if (result && result[k]) {
                result = result[k];
            } else {
                // Fallback to English if MS translation is missing
                let fallback: any = translations['EN'];
                for (const fk of keys) {
                    if (fallback && fallback[fk]) {
                        fallback = fallback[fk];
                    } else {
                        fallback = key;
                        break;
                    }
                }
                return fallback;
            }
        }

        return result || key;
    };

    return { t, lang };
};
