const { Client, MessageEmbed } = require('discord.js');
const { client, db, dbpoint, settings } = require('../../index');
const { createEmbed } = require('../../function/function/Embed');

client.on('messageCreate', async message => {
    if (message.author.bot) return;
    
    if (!message.content.startsWith(`${settings.prefix}تصفير`)) return;
    
    if (!message.member.roles.cache.has(settings.RoleCoOwner)) return;

    const mentionedUser = message.mentions.users.first();

    if (mentionedUser) {
        let staffPoints = await dbpoint.get(`Points_Staff`);
        let kdaaPoints = await dbpoint.get(`Points_Kdaa`);

        const staffData = staffPoints.find(data => data.id === mentionedUser.id);
        const kdaaData = kdaaPoints.find(data => data.id === mentionedUser.id);

        if (staffData) {
            staffData.point = 0;
            staffData.Warn = 0;
        }

        if (kdaaData) {
            kdaaData.point = 0;
        }

        await dbpoint.set(`Points_Staff`, staffPoints);
        await dbpoint.set(`Points_Kdaa`, kdaaPoints);

        const embed = createEmbed({
            interaction: message,
            title: `DONE`,
            description: `تم تصفير نقاط ${mentionedUser} بنجاح`
        });

        await message.reply({ embeds: [embed] });

    } else {
        let staffPoints = await dbpoint.get(`Points_Staff`);
        staffPoints.forEach(dataPoint => {
            dataPoint.point = 0;
            dataPoint.Warn = 0;
        });
        await dbpoint.set(`Points_Staff`, staffPoints);

        let kdaaPoints = await dbpoint.get(`Points_Kdaa`);
        kdaaPoints.forEach(dataPoint => {
            dataPoint.point = 0;
        });
        await dbpoint.set(`Points_Kdaa`, kdaaPoints);

        const embed = createEmbed({
            interaction: message,
            title: `تمت عملية التصفير بنجاح`,
            description: `تم تصفير نقاط الإدارة بالكامل`
        });

        await message.reply({ embeds: [embed] });
    }
});
