import { AppDataSource } from '../config/database';
import { ContactInquiry } from '../entities/ContactInquiry';

const repo = () => AppDataSource.getRepository(ContactInquiry);

export interface CreateContactDto {
  name: string;
  email: string;
  message: string;
}

export async function createContactInquiry(input: CreateContactDto): Promise<ContactInquiry> {
  const inquiry = repo().create({
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    message: input.message.trim(),
  });
  await repo().save(inquiry);
  return inquiry;
}
