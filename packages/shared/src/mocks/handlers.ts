import { http, HttpResponse } from 'msw'

// 이메일 목록 API
export const emailHandlers = [
  http.get('/api/emails', () => {
    return HttpResponse.json({
      emails: [
        {
          no_eskey: '1',
          dc_subject: '테스트 이메일 1',
          dc_from: 'sender@test.com',
          dc_to: ['receiver@test.com'],
          tm_email_rcv: '2024-01-15T10:30:00Z',
          eml_url: 'https://mock.s3.com/emails/1.eml',
        },
        {
          no_eskey: '2',
          dc_subject: '테스트 이메일 2',
          dc_from: 'another@test.com',
          dc_to: ['receiver@test.com'],
          tm_email_rcv: '2024-01-14T15:20:00Z',
          eml_url: 'https://mock.s3.com/emails/2.eml',
        },
        {
          no_eskey: '3',
          dc_subject: 'Draft 이메일 (첨부 불가)',
          dc_from: 'me@test.com',
          dc_to: [],
          tm_email_rcv: '',
          eml_url: null, // Draft - 첨부 불가
        },
      ],
    })
  }),

  http.get('/api/emails/:id/attachments', ({ params }) => {
    const { id } = params
    return HttpResponse.json({
      attachments: [
        {
          id: `${id}-att-1`,
          name: 'invoice.pdf',
          size: 1024000,
          presignedUrl: `https://mock.s3.com/files/${id}/invoice.pdf`,
          mimeType: 'application/pdf',
        },
        {
          id: `${id}-att-2`,
          name: 'packing_list.xlsx',
          size: 512000,
          presignedUrl: `https://mock.s3.com/files/${id}/packing_list.xlsx`,
          mimeType:
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        },
        {
          id: `${id}-att-3`,
          name: 'photo.jpg',
          size: 2048000,
          presignedUrl: `https://mock.s3.com/files/${id}/photo.jpg`,
          mimeType: 'image/jpeg',
        },
      ],
    })
  }),
]

// 파일 업로드/조회 API
export const fileHandlers = [
  http.post('/api/files/upload', async ({ request }) => {
    const body = (await request.json()) as { name: string; url: string }
    return HttpResponse.json({
      success: true,
      file: {
        sq_file: Date.now(),
        nm_file: body.name?.split('.')[0] ?? 'unknown',
        nm_file_ext: body.name?.split('.').pop() ?? '',
        nm_file_path: body.url,
        qt_file_size: Math.floor(Math.random() * 1000000) + 100000,
      },
    })
  }),

  http.get('/api/order/:orderId/files', ({ params }) => {
    const { orderId } = params
    return HttpResponse.json({
      files: [
        {
          sq_file: 1001,
          nm_file: 'contract',
          nm_file_ext: 'pdf',
          nm_file_path: `https://mock.s3.com/orders/${orderId}/contract.pdf`,
          qt_file_size: 1536000,
        },
        {
          sq_file: 1002,
          nm_file: 'invoice',
          nm_file_ext: 'pdf',
          nm_file_path: `https://mock.s3.com/orders/${orderId}/invoice.pdf`,
          qt_file_size: 768000,
        },
      ],
    })
  }),
]

export const handlers = [...emailHandlers, ...fileHandlers]
