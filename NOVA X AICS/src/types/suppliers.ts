export type SupplierStatus = "აქტიური" | "მონახაზი" | "დაბლოკილი";

export type Supplier = {
  id?: string;
  ref?: string;
  rowKey?: string;
  name: string;
  business_region?: string;
  businessRegion?: string;
  registration_date?: string;
  registrationDate?: string;
  code?: string;
  status?: SupplierStatus | string;
  tax_id?: string;
  taxId?: string;
  main_manager?: string;
  manager?: string;
  mode?: "real" | "mock";
  email?: string;
  phone?: string;
  actualAddress?: string;
  legalAddress?: string;
  partnerRef?: string;
  counterpartyRef?: string;
  integrationStatus?: OneCStatus;
};

export type SupplierFormData = {
  type: "company" | "person";
  legalType: "legal_entity" | "non_resident_legal_entity" | "individual_entrepreneur";
  legalName: string;
  fullName: string;
  lastName: string;
  firstName: string;
  middleName: string;
  birthDate: string;
  gender: string;
  countryRefOrCode: string;
  identityDocumentEnabled: boolean;
  identityDocumentType: string;
  identityDocumentSeries: string;
  identityDocumentNumber: string;
  identityDocumentIssueDate: string;
  identityDocumentValidUntil: string;
  identityDocumentIssuedBy: string;
  identityDocumentDepartmentCode: string;
  email: string;
  phone: string;
  taxId: string;
  kpp: string;
  vatPayer: boolean;
  syncTaxData: boolean;
  includeContactPerson: boolean;
  contactLastName: string;
  contactFirstName: string;
  contactFatherName: string;
  contactPhone: string;
  contactEmail: string;
  contactMobilePhone: string;
  workName: string;
  manager: string;
  managerRef: string;
  managerUuid: string;
  businessRegion: string;
  businessRegionRef: string;
  businessRegionMainManager: string;
  businessRegionMainManagerRef: string;
  relationTypes: {
    customer: boolean;
    supplier: boolean;
    otherRelations: boolean;
    other: boolean;
  };
  actualAddress: string;
  legalAddress: string;
  rsLookupUsed: boolean;
  rsLookupBranch: "person" | "company" | "fallback-company" | "";
  rsSource: string;
  rsLegalType: string;
  rsRegistryText: string;
  segment: string;
  oldProgramCode: string;
  responsible: string;
  responsibleRef: string;
  responsibleOwner: string;
  responsibleStorage: string;
  diplomat: string;
  projectManagementSystem: string;
  purchaseDay: string;
  purchaseReminderInterval: string;
  mainWorkArea: string;
  activities: string;
  workProfile: string;
  workExperience: string;
  qualificationIncomeExperience: string;
  specialCode: string;
  note: string;
  includeBankAccount: boolean;
  bankAccountNumber: string;
  currency: string;
  bankIdentificationCode: string;
  bank: string;
  correspondentAccount: string;
  contractActualAddress: string;
  contractLegalAddress: string;
};

export type OneCStatus = "created" | "mapped_existing" | "mapped_by_tax_id" | "error";

export type OneCPayload = {
  source_system: "NOVA_AICS";
  external_id?: string;
  idempotency_key?: string;
  type: "company" | "person";
  role: "supplier" | "customer" | "both";
  legal_name?: string;
  full_name?: string;
  last_name?: string;
  first_name?: string;
  middle_name?: string;
  birth_date?: string;
  gender?: string;
  country_ref_or_code?: string;
  tax_id: string;
  kpp: string;
  phone: string;
  email: string;
  vat_payer: boolean;
  sync_tax_data: boolean;
  address?: string;
  actual_address?: string;
  legal_address?: string;
  rs_lookup_used?: boolean;
  rs_lookup_branch?: "person" | "company" | "fallback-company" | "";
  rs_source?: string;
  rs_legal_type?: string;
  rs_registry_text?: string;
  responsible_name?: string;
  responsible_ref?: string;
  responsible_owner?: string;
  responsible_storage?: string;
  business_region?: string;
  business_region_ref?: string;
  business_region_main_manager?: string;
  business_region_main_manager_ref?: string;
  main_manager?: string;
  main_manager_ref?: string;
  main_manager_uuid?: string;
  include_contact_person?: boolean;
  contact_person?: {
    last_name: string;
    first_name: string;
    father_name: string;
    phone: string;
    email: string;
    mobile_phone: string;
  };
  identity_document?: {
    enabled: boolean;
    document_type_ref_or_code?: string;
    series?: string;
    number?: string;
    issue_date?: string;
    valid_until?: string;
    issued_by?: string;
    department_code?: string;
  };
};

export type OneCResponse = {
  status: OneCStatus;
  mode?: "real" | "mock";
  partner_ref?: string;
  counterparty_ref?: string;
  external_id?: string;
  idempotency_key?: string;
  message?: string;
  mock?: boolean;
};

export type CounterpartyListItem = {
  name: string;
  business_region: string;
  registration_date: string;
  code: string;
  tax_id: string;
  main_manager: string;
  status: "active" | "draft" | "blocked" | string;
};

export type CounterpartiesListResponse = {
  ok: boolean;
  mode: "real" | "mock";
  items: CounterpartyListItem[];
  total: number;
  error?: string;
};

export type TaxpayerLookupResponse = {
  ok: boolean;
  found: boolean;
  mode?: "real" | "mock";
  source?: string;
  taxpayer?: {
    tax_id: string;
    legal_name: string;
    working_name: string;
    legal_type: string;
    vat_payer: boolean;
    address: string;
    phone: string;
    email: string;
    source?: string;
  };
  error?: string;
  registry_text?: string;
  lookup_branch?: "person" | "company" | "fallback-company";
};

export type ResponsibleReferenceItem = {
  name: string;
  presentation?: string;
  description?: string;
  ref?: string;
  owner?: string;
  storage?: string;
  code?: string;
};

export type ResponsiblesReferenceResponse = {
  ok: boolean;
  mode: "real" | "mock";
  source?: string;
  storage?: string;
  owner_filter?: string;
  items: ResponsibleReferenceItem[];
  total: number;
  error?: string;
};

export type BusinessRegionReferenceItem = {
  name: string;
  code: string;
  ref: string;
  parent: string;
  parent_ref?: string;
  is_group: boolean;
  main_manager?: string;
  main_manager_ref?: string;
  status: string;
};

export type BusinessRegionsReferenceResponse = {
  ok: boolean;
  mode?: "real" | "mock";
  source?: string;
  items: BusinessRegionReferenceItem[];
  total: number;
  limit: number;
  offset: number;
  error?: string;
};

export type UserReferenceItem = {
  name: string;
  ref: string;
  uuid: string;
  person: string;
  person_uuid: string;
  department: string;
  department_uuid: string;
  status: string;
};

export type UsersReferenceResponse = {
  ok: boolean;
  mode?: "real" | "mock";
  source?: string;
  items: UserReferenceItem[];
  total: number;
  limit: number;
  offset: number;
  error?: string;
};

export type IdentityDocumentTypeItem = {
  name: string;
  code: string;
  ref: string;
  presentation: string;
  mvd_code: string;
  pfr_code: string;
  status: string;
};

export type IdentityDocumentTypesResponse = {
  ok: boolean;
  mode?: "real" | "mock";
  source?: string;
  items: IdentityDocumentTypeItem[];
  total: number;
  limit: number;
  offset: number;
  error?: string;
};

export type NomenclatureItem = {
  name: string;
  description: string;
  article: string;
  main_barcode: string;
  barcode: string;
  code: string;
  ref: string;
  status: string;
};

export type NomenclatureListResponse = {
  ok: boolean;
  mode?: string;
  items: NomenclatureItem[];
  total: number;
  limit: number;
  offset: number;
  error?: string;
};

export type EnterpriseStructureItem = {
  name: string;
  code: string;
  ref: string;
  parent: string;
  is_group: boolean;
  uuid: string;
  parent_uuid: string;
  status: string;
};

export type EnterpriseStructureListResponse = {
  ok: boolean;
  mode?: string;
  items: EnterpriseStructureItem[];
  total: number;
  limit: number;
  offset: number;
  error?: string;
};

export type EnterpriseStructureDetailItem = {
  name: string;
  code: string;
  ref: string;
  uuid: string;
  parent: string;
  parent_uuid: string;
  main_sales_warehouse: string;
  main_sales_warehouse_uuid: string;
  main_purchase_warehouse: string;
  main_purchase_warehouse_uuid: string;
  main_inventory_warehouse: string;
  main_inventory_warehouse_uuid: string;
  main_cash_desk: string;
  main_cash_desk_uuid: string;
  territorial_unit: string;
  territorial_unit_uuid: string;
  inventory_department: string;
  inventory_department_uuid: string;
  prefix: string;
  status: string;
};

export type EnterpriseStructureDetailResponse = {
  ok: boolean;
  mode?: string;
  item?: EnterpriseStructureDetailItem;
  error?: string;
};

export type EnterpriseStructureUserItem = {
  user_name: string;
  person: string;
  department: string;
  status: string;
};

export type EnterpriseStructureUsersResponse = {
  ok: boolean;
  mode?: string;
  items: EnterpriseStructureUserItem[];
  total: number;
  error?: string;
};

export type WarehouseStructureItem = {
  name: string;
  code: string;
  ref: string;
  parent: string;
  is_group: boolean;
  warehouse_type: string;
  department: string;
  responsible_person: string;
  uses_rooms: boolean;
  status: string;
};

export type WarehouseStructureListResponse = {
  ok: boolean;
  mode?: string;
  items: WarehouseStructureItem[];
  total: number;
  limit: number;
  offset: number;
  error?: string;
};

export type IntegrationLogItem = {
  id: string;
  time: string;
  supplierName: string;
  status: OneCStatus;
  partnerRef?: string;
  counterpartyRef?: string;
  message?: string;
};
