import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Vendor from '@/models/Vendor';
import { withCORS } from '@/lib/cors';

export const GET = withCORS(async () => {
  try {
    await dbConnect();

    const vendors = await Vendor.find({ status: 'pending' })
      .sort({ createdAt: -1 })
      .lean();

    const data = vendors.map((vendor) => ({
      id: vendor._id.toString(),
      businessName: vendor.businessName,
      personName: vendor.personName,
      category: vendor.category,
      email: vendor.email,
      phone: vendor.phone,
      city: vendor.city,
      status: vendor.status,
      panDocument: vendor.panDocument,
      registrationDocument: vendor.registrationDocument,
      gstDocument: vendor.gstDocument,
      createdAt: vendor.createdAt,
    }));

    return NextResponse.json(
      {
        success: true,
        data,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to load pending vendors',
      },
      { status: 500 }
    );
  }
});
