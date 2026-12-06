import {wedofAuth} from '../../index';
import {createAction} from '@neotrix/pieces-framework';
import {HttpMethod, httpClient} from '@neotrix/pieces-common';
import {wedofCommon} from '../common/wedof';

export const myOrganism = createAction({
    auth: wedofAuth,
    name: 'myOrganism',
    displayName: "Récupérer mon organisme",
    description: "Récupérer mon organisme et afficher ses détails",
    props: {},
    async run(context) {
        return (
            await httpClient.sendRequest({
                method: HttpMethod.GET,
                url:
                    wedofCommon.baseUrl + '/organisms/me',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Api-Key': context.auth.secret_text,
                },
            })
        ).body;
    },
});
