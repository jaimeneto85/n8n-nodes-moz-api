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
		description: 'Interact with Moz Links API V2 for SEO metrics and backlink analysis',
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
						name: 'URL Metrics',
						value: 'urlMetrics',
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
						name: 'Global Top Root Domains',
						value: 'globalTopRootDomains',
					},
					{
						name: 'Link Intersect',
						value: 'linkIntersect',
					},
					{
						name: 'Final Redirect',
						value: 'finalRedirect',
					},
					{
						name: 'Index Metadata',
						value: 'indexMetadata',
					},
					{
						name: 'Usage Data',
						value: 'usageData',
					},
				],
				default: 'urlMetrics',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['urlMetrics'],
					},
				},
				options: [
					{
						name: 'Get',
						value: 'get',
						description: 'Get URL metrics for one or more URLs',
						action: 'Get URL metrics',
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
						resource: ['anchorText'],
					},
				},
				options: [
					{
						name: 'Get',
						value: 'get',
						description: 'Get anchor text data for a target',
						action: 'Get anchor text',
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
						resource: ['linkingDomains'],
					},
				},
				options: [
					{
						name: 'Get',
						value: 'get',
						description: 'Get linking root domains for a target',
						action: 'Get linking domains',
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
						resource: ['topPages'],
					},
				},
				options: [
					{
						name: 'Get',
						value: 'get',
						description: 'Get top pages for a target domain',
						action: 'Get top pages',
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
						resource: ['links'],
					},
				},
				options: [
					{
						name: 'Get',
						value: 'get',
						description: 'Get individual links pointing to a target',
						action: 'Get links',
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
						resource: ['globalTopPages'],
					},
				},
				options: [
					{
						name: 'Get',
						value: 'get',
						description: 'Get globally top pages by page authority',
						action: 'Get global top pages',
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
						resource: ['globalTopRootDomains'],
					},
				},
				options: [
					{
						name: 'Get',
						value: 'get',
						description: 'Get globally top root domains by domain authority',
						action: 'Get global top root domains',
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
						resource: ['linkIntersect'],
					},
				},
				options: [
					{
						name: 'Get',
						value: 'get',
						description: 'Find domains that link to multiple targets',
						action: 'Get link intersect',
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
						resource: ['finalRedirect'],
					},
				},
				options: [
					{
						name: 'Get',
						value: 'get',
						description: 'Get final redirect URL for a target',
						action: 'Get final redirect',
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
						resource: ['indexMetadata'],
					},
				},
				options: [
					{
						name: 'Get',
						value: 'get',
						description: 'Get Moz index metadata',
						action: 'Get index metadata',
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
						resource: ['usageData'],
					},
				},
				options: [
					{
						name: 'Get',
						value: 'get',
						description: 'Get API usage data',
						action: 'Get usage data',
					},
				],
				default: 'get',
			},
			{
				displayName: 'Target URL',
				name: 'target',
				type: 'string',
				required: true,
				displayOptions: {
					show: {
						resource: ['urlMetrics', 'anchorText', 'linkingDomains', 'topPages', 'links', 'finalRedirect'],
					},
				},
				default: '',
				placeholder: 'https://example.com',
				description: 'The target URL or domain to analyze',
			},
			{
				displayName: 'Target URLs',
				name: 'targets',
				type: 'string',
				required: true,
				displayOptions: {
					show: {
						resource: ['linkIntersect'],
					},
				},
				default: '',
				placeholder: 'https://example1.com, https://example2.com',
				description: 'Comma-separated list of target URLs to find intersecting links',
			},
			{
				displayName: 'Scope',
				name: 'scope',
				type: 'options',
				displayOptions: {
					show: {
						resource: ['anchorText', 'linkingDomains', 'topPages', 'links'],
					},
				},
				options: [
					{
						name: 'Page',
						value: 'page',
					},
					{
						name: 'Subdomain',
						value: 'subdomain',
					},
					{
						name: 'Root Domain',
						value: 'root_domain',
					},
				],
				default: 'page',
				description: 'The scope of the target',
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				displayOptions: {
					show: {
						resource: ['anchorText', 'linkingDomains', 'topPages', 'links', 'globalTopPages', 'globalTopRootDomains', 'linkIntersect'],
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
						resource: ['urlMetrics'],
						operation: ['get'],
					},
				},
				options: [
					{
						displayName: 'Additional Targets',
						name: 'additionalTargets',
						type: 'string',
						default: '',
						description: 'Additional URLs to analyze (comma-separated, up to 50 total)',
					},
				],
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['anchorText', 'linkingDomains', 'topPages', 'links'],
						operation: ['get'],
					},
				},
				options: [
					{
						displayName: 'Sort',
						name: 'sort',
						type: 'options',
						options: [
							{
								name: 'Page Authority',
								value: 'page_authority',
							},
							{
								name: 'Domain Authority',
								value: 'domain_authority',
							},
							{
								name: 'Link Propensity',
								value: 'link_propensity',
							},
							{
								name: 'Spam Score',
								value: 'spam_score',
							},
						],
						default: 'page_authority',
						description: 'How to sort the results',
					},
					{
						displayName: 'Filter',
						name: 'filter',
						type: 'options',
						options: [
							{
								name: 'All',
								value: '',
							},
							{
								name: 'External',
								value: 'external',
							},
							{
								name: 'Follow',
								value: 'follow',
							},
							{
								name: 'No Follow',
								value: 'nofollow',
							},
						],
						default: '',
						description: 'Filter links by type',
					},
				],
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['linkIntersect'],
						operation: ['get'],
					},
				},
				options: [
					{
						displayName: 'Exclude Target',
						name: 'excludeTarget',
						type: 'string',
						default: '',
						description: 'Target URL that linking domains should NOT link to',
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

				if (resource === 'urlMetrics') {
					if (operation === 'get') {
						const target = this.getNodeParameter('target', i) as string;
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;
						
						const targets = [target];
						if (additionalFields.additionalTargets) {
							const extraTargets = (additionalFields.additionalTargets as string)
								.split(',')
								.map((t) => t.trim())
								.filter((t) => t);
							targets.push(...extraTargets);
						}

						const body: IDataObject = {
							targets,
						};

						responseData = await mozApiRequest.call(this, 'POST', '/url_metrics', body);
					}
				} else if (resource === 'anchorText') {
					if (operation === 'get') {
						const target = this.getNodeParameter('target', i) as string;
						const scope = this.getNodeParameter('scope', i) as string;
						const limit = this.getNodeParameter('limit', i) as number;
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;

						const body: IDataObject = {
							target,
							scope,
							limit,
						};

						if (additionalFields.sort) {
							body.sort = additionalFields.sort;
						}

						responseData = await mozApiRequest.call(this, 'POST', '/anchor_text', body);
					}
				} else if (resource === 'linkingDomains') {
					if (operation === 'get') {
						const target = this.getNodeParameter('target', i) as string;
						const scope = this.getNodeParameter('scope', i) as string;
						const limit = this.getNodeParameter('limit', i) as number;
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;

						const body: IDataObject = {
							target,
							scope,
							limit,
						};

						if (additionalFields.sort) {
							body.sort = additionalFields.sort;
						}
						if (additionalFields.filter) {
							body.filter = additionalFields.filter;
						}

						responseData = await mozApiRequest.call(this, 'POST', '/linking_root_domains', body);
					}
				} else if (resource === 'topPages') {
					if (operation === 'get') {
						const target = this.getNodeParameter('target', i) as string;
						const scope = this.getNodeParameter('scope', i) as string;
						const limit = this.getNodeParameter('limit', i) as number;
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;

						const body: IDataObject = {
							target,
							scope,
							limit,
						};

						if (additionalFields.sort) {
							body.sort = additionalFields.sort;
						}

						responseData = await mozApiRequest.call(this, 'POST', '/top_pages', body);
					}
				} else if (resource === 'links') {
					if (operation === 'get') {
						const target = this.getNodeParameter('target', i) as string;
						const scope = this.getNodeParameter('scope', i) as string;
						const limit = this.getNodeParameter('limit', i) as number;
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;

						const body: IDataObject = {
							target,
							target_scope: scope,
							limit,
						};

						if (additionalFields.sort) {
							body.sort = additionalFields.sort;
						}
						if (additionalFields.filter) {
							body.filter = additionalFields.filter;
						}

						responseData = await mozApiRequest.call(this, 'POST', '/links', body);
					}
				} else if (resource === 'globalTopPages') {
					if (operation === 'get') {
						const limit = this.getNodeParameter('limit', i) as number;

						const body: IDataObject = {
							limit,
						};

						responseData = await mozApiRequest.call(this, 'POST', '/global_top_pages', body);
					}
				} else if (resource === 'globalTopRootDomains') {
					if (operation === 'get') {
						const limit = this.getNodeParameter('limit', i) as number;

						const body: IDataObject = {
							limit,
						};

						responseData = await mozApiRequest.call(this, 'POST', '/global_top_root_domains', body);
					}
				} else if (resource === 'linkIntersect') {
					if (operation === 'get') {
						const targetsString = this.getNodeParameter('targets', i) as string;
						const limit = this.getNodeParameter('limit', i) as number;
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;

						const targets = targetsString.split(',').map((t) => t.trim()).filter((t) => t);

						const body: IDataObject = {
							targets,
							limit,
						};

						if (additionalFields.excludeTarget) {
							body.exclude_target = additionalFields.excludeTarget;
						}

						responseData = await mozApiRequest.call(this, 'POST', '/link_intersect', body);
					}
				} else if (resource === 'finalRedirect') {
					if (operation === 'get') {
						const target = this.getNodeParameter('target', i) as string;

						const body: IDataObject = {
							target,
						};

						responseData = await mozApiRequest.call(this, 'POST', '/final_redirect', body);
					}
				} else if (resource === 'indexMetadata') {
					if (operation === 'get') {
						responseData = await mozApiRequest.call(this, 'GET', '/index_metadata');
					}
				} else if (resource === 'usageData') {
					if (operation === 'get') {
						responseData = await mozApiRequest.call(this, 'GET', '/usage_data');
					}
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

