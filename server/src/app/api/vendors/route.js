import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Vendor from '@/models/Vendor';
import { withCORS } from '@/lib/cors';

const normalizeString = (value) => {
  if (typeof value === 'string') {
    return value.trim();
  }
  if (value === undefined || value === null) {
    return '';
  }
  return String(value).trim();
};

const buildDocumentPayload = (input) => {
  if (!input) {
    return {};
  }

  if (typeof input === 'object' && input !== null) {
    return {
      name: normalizeString(input.name),
      type: normalizeString(input.type),
      data: typeof input.data === 'string' ? input.data : '',
    };
  }

  return {
    name: normalizeString(input),
    type: '',
    data: '',
  };
};

export const GET = withCORS(async (request) => {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const vendorId = searchParams.get('vendorId')?.trim();

    if (!vendorId) {
      return NextResponse.json(
        {
          success: false,
          message: 'Vendor id is required',
        },
        { status: 400 }
      );
    }

    const vendor = await Vendor.findById(vendorId).lean();

    if (!vendor) {
      return NextResponse.json(
        {
          success: false,
          message: 'Vendor not found',
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          id: vendor._id.toString(),
          panDocument: vendor.panDocument,
          registrationDocument: vendor.registrationDocument,
          gstDocument: vendor.gstDocument,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to load vendor documents',
      },
      { status: 500 }
    );
  }
});

export const POST = withCORS(async (request) => {
  try {
    await dbConnect();
    const payload = await request.json();

    const requiredFields = [
      'businessName',
      'personName',
      'email',
      'phone',
      'category',
      'city',
      'password',
    ];

    const missingFields = requiredFields.filter((field) => {
      const value = payload[field];
      return !value || !normalizeString(value);
    });

    if (missingFields.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `Missing required fields: ${missingFields.join(', ')}`,
        },
        { status: 400 }
      );
    }

    const vendorData = {
      businessName: normalizeString(payload.businessName),
      personName: normalizeString(payload.personName),
      email: normalizeString(payload.email),
      emailVerified: Boolean(payload.emailVerified),
      emailOtp: normalizeString(payload.emailOtp),
      phone: normalizeString(payload.phone),
      phoneVerified: Boolean(payload.phoneVerified),
      mobileOtp: normalizeString(payload.mobileOtp),
      category: normalizeString(payload.category),
      city: normalizeString(payload.city),
      password: typeof payload.password === 'string' ? payload.password : String(payload.password || ''),
      panDocument: buildDocumentPayload(payload.panDocument),
      registrationDocument: buildDocumentPayload(payload.registrationDocument),
      gstDocument: buildDocumentPayload(payload.gstDocument),
      status: 'pending',
      rejectionReason: '',
    };

    const vendor = await Vendor.create(vendorData);

    return NextResponse.json(
      {
        success: true,
        data: {
          id: vendor._id.toString(),
          businessName: vendor.businessName,
          category: vendor.category,
          email: vendor.email,
          phone: vendor.phone,
          status: vendor.status,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error?.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: 'Vendor with this email already exists',
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to create vendor',
      },
      { status: 500 }
    );
  }
});
