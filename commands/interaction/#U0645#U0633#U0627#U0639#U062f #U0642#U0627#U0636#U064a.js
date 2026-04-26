const {
    Intents, Collection, Client, GuildMember, MessageActionRow, WebhookClient,
    MessagePayload, GatewayIntentBits, MessageSelectMenu, Modal, MessageEmbed,
    MessageButton, MessageAttachment, Permissions, TextInputComponent
} = require('discord.js');
const { client, settings } = require('../../index');

client.on('interactionCreate', async (interaction) => {
    if (interaction.customId === 'Help') {
    if (!interaction.member.roles.cache.has(settings.Admins.DiscordStaff)) {
        return interaction.reply({ content: 'ليس لديك صلاحيات للوصول إلى  الأمر.', ephemeral: true });
    }}

    if (!interaction.isButton() && !interaction.isSelectMenu() && !interaction.isModalSubmit()) return;

    if (interaction.isButton() && interaction.customId === 'Help') {
        const selectMenu = new MessageSelectMenu()
            .setCustomId('ticketActions')
            .setPlaceholder('يرجى التحديد')
            .addOptions([
                { label: 'تغيير اسم التذكرة', value: 'renameTicket' },
                { label: 'إضافة شخص إلى التذكرة', value: 'addPerson' },
                { label: 'إزالة شخص من التذكرة', value: 'removePerson' },
                { label: 'ريسيت للمنيو', value: 'resetMenu' }
            ]);
        const row = new MessageActionRow().addComponents(selectMenu);
        await interaction.reply({ content: 'اختار اللي انت عايزه من القائمة', components: [row], ephemeral: true });
    }

    if (interaction.isSelectMenu() && interaction.customId === 'ticketActions') {
        const selectedValue = interaction.values[0];
        const ticketChannel = interaction.channel;
        if (!ticketChannel) {
            return interaction.reply({ content: 'تعذر العثور على القناة.', ephemeral: true });
        }
        switch (selectedValue) {
            case 'renameTicket': {
                const renameModal = new Modal()
                    .setCustomId('renameTicketModal')
                    .setTitle('تغيير اسم التذكرة')
                    .addComponents(
                        new MessageActionRow().addComponents(
                            new TextInputComponent()
                                .setCustomId('newTicketName')
                                .setLabel('اسم التذكرة الجديد')
                                .setStyle('SHORT')
                                .setRequired(true)
                        )
                    );
                await interaction.showModal(renameModal);
                break;
            }
            case 'addPerson': {
                const addModal = new Modal()
                    .setCustomId('addPersonModal')
                    .setTitle('إضافة شخص إلى التذكرة')
                    .addComponents(
                        new MessageActionRow().addComponents(
                            new TextInputComponent()
                                .setCustomId('personId')
                                .setLabel('أدخل ID الشخص')
                                .setStyle('SHORT')
                                .setRequired(true)
                        )
                    );
                await interaction.showModal(addModal);
                break;
            }
            case 'removePerson': {
                const removeModal = new Modal()
                    .setCustomId('removePersonModal')
                    .setTitle('إزالة شخص من التذكرة')
                    .addComponents(
                        new MessageActionRow().addComponents(
                            new TextInputComponent()
                                .setCustomId('personIdRemove')
                                .setLabel('أدخل ID الشخص')
                                .setStyle('SHORT')
                                .setRequired(true)
                        )
                    );
                await interaction.showModal(removeModal);
                break;
            }
            case 'resetMenu': {
                await interaction.message.edit({ components: [] });
                await interaction.reply({ content: 'تمت إعادة ضبط القائمة.', ephemeral: true });
                break;
            }
        }
    }

    if (interaction.isModalSubmit()) {
        const ticketChannel = interaction.channel;
        if (!ticketChannel) {
            return interaction.reply({ content: 'تعذر العثور على القناة.', ephemeral: true });
        }
        if (interaction.customId === 'renameTicketModal') {
            const newTicketName = interaction.fields.getTextInputValue('newTicketName');
            await ticketChannel.setName(newTicketName).catch(() => {
                interaction.reply({ content: 'تعذر تغيير اسم التذكرة.', ephemeral: true });
            });
            await interaction.reply({ content: `تم تغيير اسم التذكرة إلى ${newTicketName}.`, ephemeral: true });
        }
        if (interaction.customId === 'addPersonModal') {
            const personId = interaction.fields.getTextInputValue('personId');
            const member = await interaction.guild.members.fetch(personId).catch(() => null);
            if (!member) {
                return interaction.reply({ content: 'تعذر العثور على الشخص.', ephemeral: true });
            }
            await ticketChannel.permissionOverwrites.create(member, { VIEW_CHANNEL: true, SEND_MESSAGES: true });
            await interaction.reply({ content: `تمت إضافة ${member} إلى التذكرة.`, ephemeral: true });
        }
        if (interaction.customId === 'removePersonModal') {
            const personIdRemove = interaction.fields.getTextInputValue('personIdRemove');
            const member = await interaction.guild.members.fetch(personIdRemove).catch(() => null);
            if (!member) {
                return interaction.reply({ content: 'تعذر العثور على الشخص.', ephemeral: true });
            }
            await ticketChannel.permissionOverwrites.delete(member);
            await interaction.reply({ content: `تمت إزالة ${member} من التذكرة.`, ephemeral: true });
        }
    }
});
