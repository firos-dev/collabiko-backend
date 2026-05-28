import { PaymentStatus } from '../types/enums';
import { Application } from './Application';
export declare class Payment {
    id: string;
    applicationId: string;
    amount: string;
    currency: string;
    status: PaymentStatus | null;
    paidAt: Date | null;
    createdAt: Date;
    application: Application;
}
//# sourceMappingURL=Payment.d.ts.map