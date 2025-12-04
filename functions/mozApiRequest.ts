import type {
	IExecuteFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	IDataObject,
} from 'n8n-workflow';

const BASE_URL = 'https://lsapi.seomoz.com/v2';

export async function mozApiRequest(
	this: IExecuteFunctions,
	method: IHttpRequestMethods,
	endpoint: string,
	body: IDataObject = {},
): Promise<IDataObject | IDataObject[]> {
	const options: IHttpRequestOptions = {
		method,
		url: `${BASE_URL}${endpoint}`,
		json: true,
	};

	if (Object.keys(body).length > 0) {
		options.body = body;
	}

	return this.helpers.httpRequestWithAuthentication.call(this, 'mozApi', options);
}

export async function mozApiRequestAllItems(
	this: IExecuteFunctions,
	method: IHttpRequestMethods,
	endpoint: string,
	body: IDataObject = {},
	limit?: number,
): Promise<IDataObject[]> {
	const results: IDataObject[] = [];
	let nextToken: string | undefined;
	const requestLimit = limit || 50;

	do {
		const requestBody: IDataObject = { ...body, limit: Math.min(requestLimit, 50) };
		if (nextToken) {
			requestBody.next_token = nextToken;
		}

		const response = (await mozApiRequest.call(this, method, endpoint, requestBody)) as IDataObject;
		
		if (response.results && Array.isArray(response.results)) {
			results.push(...(response.results as IDataObject[]));
		}

		nextToken = response.next_token as string | undefined;

		if (limit && results.length >= limit) {
			break;
		}
	} while (nextToken);

	return limit ? results.slice(0, limit) : results;
}

