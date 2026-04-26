const cron = require('node-cron');
cron.schedule('0 22 * * *', async () => { 
    console.log(chalk.red(`Time Clear Messages in Rooms Sellers (12 AM Egypt Time)`));

    const channelsToEdit = settings.Close_Open.Rooms;

    for (let i = 0; i < channelsToEdit.length; i++) {
        const channelId = channelsToEdit[i];
        const channel = client.channels.cache.get(channelId);

        if (channel) {
            try {
                const fetchedMessages = await channel.messages.fetch();
                await channel.bulkDelete(fetchedMessages, true);
                console.log(chalk.gray.bgBlack(`Done clearing messages in Room ${channel.name}`));
            } catch (error) {
                console.error(`Error clearing messages in Room (${channelId}):`, error);
            }
        } else {
            console.error(`Room Err (${channelId})`);
        }
    }

    const Server = client.guilds.cache.get(settings.ServerInfo.serverID);
    const embed = createEmbed({
        title: 'تم حذف الرسائل',
        description: `تم حذف الرسائل الموجودة في الرومات.`
    });
    const log = Server.channels.cache.get(settings.Close_Open.log);

    if (log) {
        const messages = await log.messages.fetch();
        await log.bulkDelete(messages);
        await log.send({ embeds: [embed] });
        await log.send({ files: [settings.ServerInfo.line] });
    } else {
        console.error('Log channel not found');
    }
});
