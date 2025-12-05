import type {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	IDataObject,
} from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

import { mozApiRequest } from '../../functions/mozApiRequest';

export class MozApi implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Moz API',
		name: 'mozApi',
		icon: 'file:moz-api.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Interact with Moz Data API for SEO metrics and backlink analysis',
		defaults: {
			name: 'Moz API',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'mozApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Site Metrics',
						value: 'siteMetrics',
					},
					{
						name: 'Anchor Text',
						value: 'anchorText',
					},
					{
						name: 'Linking Domains',
						value: 'linkingDomains',
					},
					{
						name: 'Top Pages',
						value: 'topPages',
					},
					{
						name: 'Links',
						value: 'links',
					},
					{
						name: 'Global Top Pages',
						value: 'globalTopPages',
					},
					{
						name: 'Quota',
						value: 'quota',
					},
				],
				default: 'siteMetrics',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['siteMetrics'],
					},
				},
				options: [
					{
						name: 'Get',
						value: 'get',
						description: 'Get site metrics (DA, PA, Spam Score, etc.)',
						action: 'Get site metrics',
					},
					{
						name: 'Get Multiple',
						value: 'getMultiple',
						description: 'Get metrics for multiple sites',
						action: 'Get multiple site metrics',
					},
				],
				default: 'get',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['anchorText', 'linkingDomains', 'topPages', 'links', 'globalTopPages', 'quota'],
					},
				},
				options: [
					{
						name: 'Get',
						value: 'get',
						action: 'Get data',
					},
				],
				default: 'get',
			},
			{
				displayName: 'Target Site',
				name: 'target',
				type: 'string',
				required: true,
				displayOptions: {
					show: {
						resource: ['siteMetrics', 'anchorText', 'linkingDomains', 'topPages', 'links'],
					},
					hide: {
						operation: ['getMultiple'],
					},
				},
				default: '',
				placeholder: 'moz.com',
				description: 'The target domain or URL to analyze',
			},
			{
				displayName: 'Scope',
				name: 'scope',
				type: 'options',
				displayOptions: {
					show: {
						resource: ['siteMetrics', 'anchorText', 'linkingDomains', 'topPages', 'links'],
					},
					hide: {
						operation: ['getMultiple'],
					},
				},
				options: [
					{
						name: 'Domain',
						value: 'domain',
					},
					{
						name: 'Subdomain',
						value: 'subdomain',
					},
					{
						name: 'Subfolder',
						value: 'subfolder',
					},
					{
						name: 'URL',
						value: 'url',
					},
				],
				default: 'domain',
				description: 'The scope to define how the query is parsed',
			},
			{
				displayName: 'Targets',
				name: 'targets',
				type: 'string',
				required: true,
				displayOptions: {
					show: {
						resource: ['siteMetrics'],
						operation: ['getMultiple'],
					},
				},
				default: '',
				placeholder: 'moz.com, ahrefs.com',
				description: 'Comma-separated list of domains to analyze',
			},
			{
				displayName: 'Scope',
				name: 'multipleScope',
				type: 'options',
				displayOptions: {
					show: {
						resource: ['siteMetrics'],
						operation: ['getMultiple'],
					},
				},
				options: [
					{
						name: 'Domain',
						value: 'domain',
					},
					{
						name: 'Subdomain',
						value: 'subdomain',
					},
					{
						name: 'Subfolder',
						value: 'subfolder',
					},
					{
						name: 'URL',
						value: 'url',
					},
				],
				default: 'domain',
				description: 'The scope to define how the queries are parsed',
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				displayOptions: {
					show: {
						resource: ['anchorText', 'linkingDomains', 'topPages', 'links', 'globalTopPages'],
					},
				},
				typeOptions: {
					minValue: 1,
					maxValue: 50,
				},
				default: 25,
				description: 'Max number of results to return',
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['links', 'linkingDomains'],
					},
				},
				options: [
					{
						displayName: 'Sort',
						name: 'sort',
						type: 'options',
						options: [
							{
								name: 'Domain Authority',
								value: 'domain_authority',
							},
							{
								name: 'Page Authority',
								value: 'page_authority',
							},
							{
								name: 'Spam Score',
								value: 'spam_score',
							},
						],
						default: 'domain_authority',
						description: 'How to sort the results',
					},
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		const resource = this.getNodeParameter('resource', 0) as string;
		const operation = this.getNodeParameter('operation', 0) as string;

		for (let i = 0; i < items.length; i++) {
			try {
				let responseData: IDataObject | IDataObject[];

				if (resource === 'siteMetrics') {
					if (operation === 'get') {
						const target = this.getNodeParameter('target', i) as string;
						const scope = this.getNodeParameter('scope', i) as string;
						responseData = await mozApiRequest.call(this, 'data.site.metrics.fetch', {
							site_query: {
								query: target,
								scope,
							},
						});
					} else if (operation === 'getMultiple') {
						const targetsString = this.getNodeParameter('targets', i) as string;
						const scope = this.getNodeParameter('multipleScope', i) as string;
						const targets = targetsString.split(',').map((t) => t.trim()).filter((t) => t);
						responseData = await mozApiRequest.call(this, 'data.site.metrics.fetch-multiple', {
							site_queries: targets.map((t) => ({ query: t, scope })),
						});
					}
				} else if (resource === 'anchorText') {
					const target = this.getNodeParameter('target', i) as string;
					const scope = this.getNodeParameter('scope', i) as string;
					const limit = this.getNodeParameter('limit', i) as number;
					responseData = await mozApiRequest.call(this, 'data.site.anchor-text.list', {
						site_query: { query: target, scope },
						limit,
					});
				} else if (resource === 'linkingDomains') {
					const target = this.getNodeParameter('target', i) as string;
					const scope = this.getNodeParameter('scope', i) as string;
					const limit = this.getNodeParameter('limit', i) as number;
					const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;
					const params: IDataObject = { site_query: { query: target, scope }, limit };
					if (additionalFields.sort) params.sort = additionalFields.sort;
					responseData = await mozApiRequest.call(this, 'data.site.linking-domain.list', params);
				} else if (resource === 'topPages') {
					const target = this.getNodeParameter('target', i) as string;
					const scope = this.getNodeParameter('scope', i) as string;
					const limit = this.getNodeParameter('limit', i) as number;
					responseData = await mozApiRequest.call(this, 'data.site.top-page.list', {
						site_query: { query: target, scope },
						limit,
					});
				} else if (resource === 'links') {
					const target = this.getNodeParameter('target', i) as string;
					const scope = this.getNodeParameter('scope', i) as string;
					const limit = this.getNodeParameter('limit', i) as number;
					const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;
					const params: IDataObject = { site_query: { query: target, scope }, limit };
					if (additionalFields.sort) params.sort = additionalFields.sort;
					responseData = await mozApiRequest.call(this, 'data.site.link.list', params);
				} else if (resource === 'globalTopPages') {
					const limit = this.getNodeParameter('limit', i) as number;
					responseData = await mozApiRequest.call(this, 'data.global.top-page.list', {
						limit,
					});
				} else if (resource === 'quota') {
					responseData = await mozApiRequest.call(this, 'quota.lookup', {
						path: 'api.limits.data.rows',
					});
				}

				if (responseData! !== undefined) {
					if (Array.isArray(responseData)) {
						returnData.push(...responseData.map((item) => ({ json: item })));
					} else {
						returnData.push({ json: responseData });
					}
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({ json: { error: (error as Error).message } });
					continue;
				}
				throw new NodeOperationError(this.getNode(), error as Error, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
