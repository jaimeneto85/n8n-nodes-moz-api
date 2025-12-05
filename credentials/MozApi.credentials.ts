import type {
	ICredentialDataDecryptedObject,
	ICredentialTestRequest,
	ICredentialType,
	IHttpRequestOptions,
	INodeProperties,
} from 'n8n-workflow';

export class MozApi implements ICredentialType {
	name = 'mozApi';
	displayName = 'Moz API';
	documentationUrl = 'https://moz.com/api/docs';
	properties: INodeProperties[] = [
		{
			displayName: 'API Token',
			name: 'apiToken',
			type: 'string',
			typeOptions: {
				password: true,
			},
			default: '',
			required: true,
			description: 'Your Moz API Token from the Moz API dashboard',
		},
	];

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.moz.com',
			url: '/jsonrpc',
			method: 'POST',
			body: {
				jsonrpc: '2.0',
				id: 'n8n-moz-credential-test-1234567890',
				method: 'quota.lookup',
				params: {
					data: {
						path: 'api.limits.data.rows',
					},
				},
			},
		},
	};

	async authenticate(
		credentials: ICredentialDataDecryptedObject,
		requestOptions: IHttpRequestOptions,
	): Promise<IHttpRequestOptions> {
		requestOptions.headers = requestOptions.headers ?? {};
		requestOptions.headers['x-moz-token'] = credentials.apiToken as string;
		requestOptions.headers['Content-Type'] = 'application/json';
		return requestOptions;
	}
}
