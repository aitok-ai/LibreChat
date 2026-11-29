const mockAggregate = jest.fn();

jest.mock('mongoose', () => ({
  models: {
    Conversation: { aggregate: (...args) => mockAggregate(...args) },
  },
}));

const { getHottestConvo } = require('./Conversation');

describe('getHottestConvo', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns public conversations from other users ordered by combined popularity', async () => {
    const conversations = [{ conversationId: 'popular' }, { conversationId: 'second' }];
    mockAggregate.mockResolvedValue(conversations);

    await expect(getHottestConvo('current-user')).resolves.toEqual(conversations);
    expect(mockAggregate).toHaveBeenCalledWith([
      { $match: { isPrivate: false, user: { $ne: 'current-user' } } },
      { $addFields: { totalLikesAndViewCount: { $sum: ['$likes', '$viewCount'] } } },
      { $sort: { totalLikesAndViewCount: -1 } },
      { $limit: 200 },
    ]);
  });
});
