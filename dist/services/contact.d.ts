import { ContactInquiry } from '../entities/ContactInquiry';
export interface CreateContactDto {
    name: string;
    email: string;
    message: string;
}
export declare function createContactInquiry(input: CreateContactDto): Promise<ContactInquiry>;
//# sourceMappingURL=contact.d.ts.map