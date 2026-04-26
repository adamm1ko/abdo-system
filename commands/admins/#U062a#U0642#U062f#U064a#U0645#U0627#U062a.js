const { 
    Intents, Collection, Client, GuildMember, MessageActionRow, WebhookClient, MessagePayload, 
    GatewayIntentBits, MessageSelectMenu, Modal, MessageEmbed, MessageButton, MessageAttachment, 
    Permissions, TextInputComponent 
} = require('discord.js');
const { client, db, settings } = require('../../index');
const { createEmbed } = require('../../function/function/Embed');
const { RBPrefix } = require('../../config/settings');

client.on('messageCreate', async message => {
    if (message.author.bot) return;
    if (message.content === `${settings.prefix}apply`) {
        if (!message.member.roles.cache.has(settings.RoleCoOwner)) return;

        const staffSettings = settings.Apply.staff;
        const embed = createEmbed({
            interaction: message,
         title: `Haland Shop Apply`,
            image: settings.ServerInfo.ApplyImage,
            color: settings.لون_الامبيد,
            description: `الشعار اجباري و ليس اختياري
تقدم مرتين بدون شعار = @Black List Staff
ملاحظات :
يوجد رواتب 40الف لكل تحذير - و60الف لكل تكت
يوجد  هدايا ووفعاليات يومية واسبوعية`});

        const staffButton = new MessageButton()
            .setCustomId('staffButton')
            .setEmoji(settings.emojis.emojiapply)
            .setStyle(staffSettings.type ? 'SUCCESS' : 'DANGER');

        const row = new MessageActionRow().addComponents(staffButton);

        await message.channel.send({ embeds: [embed], components: [row] });
    }
});

///////// اداري 
client.on('interactionCreate', async interaction => {
    if (!interaction.isButton()) return;
    if (interaction.customId === 'staffButton') {
        if (
            !interaction.user.displayName.startsWith(RBPrefix) && 
            !interaction.user.displayName.startsWith(`!${RBPrefix}`) && 
            !interaction.user.displayName.startsWith(`! ${RBPrefix}`)
        ) {
            return await interaction.reply({
                content: `**لازم تحط شعارك الاول زي كدا \n${RBPrefix} | ${interaction.user.displayName}**`, 
                ephemeral: true
            });
        }
        
        const nameInput = new TextInputComponent()
            .setCustomId('name')
            .setLabel('اسمك ايه ؟')
            .setPlaceholder('مثال : محمد')
            .setStyle('SHORT');

        const ageInput = new TextInputComponent()
            .setCustomId('age')
            .setLabel('كام عمرك ؟')
            .setPlaceholder('مثال : 18')
            .setStyle('SHORT');

        const countryInput = new TextInputComponent()
            .setCustomId('country')
            .setLabel('انت منين ؟')
            .setPlaceholder('مثال : مصر')
            .setStyle('SHORT');

        const hoursInput = new TextInputComponent()
            .setCustomId('hours')
            .setLabel('كام عدد ساعات تفاعلك؟')
            .setPlaceholder('مثال : 14 ساعه فاليوم')
            .setStyle('SHORT');

        const info = new TextInputComponent()
            .setCustomId('info')
            .setLabel('ازاي هتقدر تفيدنا؟')
            .setPlaceholder('مثال : بعرف استلم تكتات واتعامل فيها , براقب رومات البيع')
            .setStyle('PARAGRAPH');

        const row = new MessageActionRow().addComponents(nameInput);
        const row2 = new MessageActionRow().addComponents(ageInput);
        const row3 = new MessageActionRow().addComponents(countryInput);
        const row4 = new MessageActionRow().addComponents(hoursInput);
        const row5 = new MessageActionRow().addComponents(info);

        const modal = new Modal()
            .setCustomId('staffModal')
            .setTitle('املأ الاستبيان'); 

        await modal.addComponents(row, row2, row3, row4, row5);
        await interaction.showModal(modal);
    }
});


client.on('interactionCreate', async interaction => {
    if (!interaction.isModalSubmit()) return;
    if (interaction.customId === 'staffModal') {
        await interaction.reply({ content: 'تم ارسال تقديمك بنجاح ✔', ephemeral: true });
    }
});
