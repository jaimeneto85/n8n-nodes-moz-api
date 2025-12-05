import type {
	IExecuteFunctions,
	IHttpRequestOptions,
	IDataObject,
} from 'n8n-workflow';

const BASE_URL = 'https://api.moz.com';

export async function mozApiRequest(
	this: IExecuteFunctions,
	method: string,
	params: IDataObject = {},
): Promise<IDataObject | IDataObject[]> {
	const options: IHttpRequestOptions = {
		method: 'POST',
		url: `${BASE_URL}/jsonrpc`,
		json: true,
		body: {
			jsonrpc: '2.0',
			id: `n8n-moz-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`,
			method,
			params: {
				data: params,
			},
		},
	};

	const response = await this.helpers.httpRequestWithAuthentication.call(
		this,
		'mozApi',
		options,
	) as IDataObject;

	if (response.error) {
		const error = response.error as IDataObject;
		throw new Error(`Moz API Error: ${error.message || JSON.stringify(error)}`);
	}

	return response.result as IDataObject | IDataObject[];
}
