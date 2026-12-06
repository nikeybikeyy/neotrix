import { pipedriveAuth } from '../../index';
import { createAction, Property } from '@neotrix/pieces-framework';
import { pipedriveApiCall } from '../common';
import { HttpMethod } from '@neotrix/pieces-common';

export const getNoteAction = createAction({
	auth: pipedriveAuth,
	name: 'get-note',
	displayName: 'Retrieve a Note',
	description: 'Finds a note by ID.',
	props: {
		noteId: Property.Number({
			displayName: 'Note ID',
			required: true,
		}),
	},
	async run(context) {
		try {
			const response = await pipedriveApiCall({
				accessToken: context.auth.access_token,
				ntIdomain: context.auth.data['api_domain'],
				method: HttpMethod.GET,
				resourceUri: `/v1/notes/${context.propsValue.noteId}`,
			});
			return response;
		} catch (error) {
			return {
				success: false,
                data:{}
			};
		}
	},
});
